import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { appendFile, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseArgs, stripVTControlCharacters } from 'node:util';
import { chromium, type Browser } from 'playwright-core';
import { BASE_ICONS } from '../../scripts/dev-icons.ts';
import { importsFor, range, rendered, replacements } from './common.ts';

const { values } = parseArgs({ options: { webpack: { type: 'boolean' } } });
const bundler = values.webpack ? 'webpack' : 'turbopack';
const dir = import.meta.dirname;
const react = resolve(dir, '../../packages/react');
const pkg = '@material-symbols-svg/react';
const require = createRequire(import.meta.url);
const modes = ['none', 'root', 'optimized', 'deep'] as const;
type Mode = typeof modes[number];

function component(mode: Mode, label: string, icons: string[]): string {
  const imports = importsFor(pkg, mode, icons);
  return `'use client';
import { useEffect, useState } from 'react';
${imports}
export default function Toolbar() {
  const [count, setCount] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <main data-ready={ready}>
    <button onClick={() => setCount(count + 1)}>{count}</button>
    <span>${label}</span>
    ${icons.map(name => `<${name} />`).join('\n    ')}
  </main>;
}
`;
}

async function trial(browser: Browser, work: string, mode: Mode, round: number) {
  const app = await mkdtemp(join(work, mode + '-'));
  const toolbar = join(app, 'app/toolbar.jsx');
  const names = mode === 'none' ? [] : [...BASE_ICONS];
  await mkdir(join(app, 'app'));
  await writeFile(join(app, 'package.json'), '{"private":true}');
  await writeFile(join(app, 'next.config.mjs'), 'export default ' + JSON.stringify({
    turbopack: { root: dir },
    experimental: mode === 'optimized' ? { optimizePackageImports: [pkg] } : {},
  }));
  await writeFile(join(app, 'app/layout.jsx'),
    'export default function Layout({children}) { return <html><body>{children}</body></html> }');
  await writeFile(join(app, 'app/page.jsx'),
    "import Toolbar from './toolbar'; export default function Page() { return <Toolbar /> }");
  await writeFile(toolbar, component(mode, 'initial', names));

  const page = await browser.newPage();
  page.setDefaultTimeout(30000);
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  const server = spawn(process.execPath, [
    require.resolve('next/dist/bin/next'), 'dev', '--' + bundler, '-H', '127.0.0.1', '-p', '0',
  ], {
    cwd: app, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1', NO_COLOR: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const exited = once(server, 'exit');
  let log = '';
  server.stdout.on('data', chunk => { log += stripVTControlCharacters(String(chunk)); });
  server.stderr.on('data', chunk => { log += stripVTControlCharacters(String(chunk)); });
  try {
    const deadline = Date.now() + 30000;
    while (!log.includes('Ready in') && server.exitCode === null && Date.now() < deadline) await delay(50);
    const url = log.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
    assert(url && log.includes('Ready in'), 'Next.js did not start');
    const start = performance.now();
    const response = await page.goto(url, { waitUntil: 'commit', timeout: 90000 });
    assert.equal(response?.status(), 200);
    await rendered(page, 'initial', names, 'main[data-ready="true"]');
    const initial = performance.now() - start;
    const jsBytes = await page.evaluate(() => (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
      .filter(entry => entry.initiatorType === 'script')
      .reduce((sum, entry) => sum + entry.decodedBodySize, 0));
    const button = page.locator('main button');
    await button.click();
    await page.waitForFunction(() => document.querySelector('main button')?.textContent === '1');
    const origin = await page.evaluate(() => performance.timeOrigin);

    async function edit(label: string, icons: string[]): Promise<number> {
      await delay(350);
      const source = component(mode, label, icons);
      const start = performance.now();
      await writeFile(toolbar, source);
      await rendered(page, label, icons, 'main[data-ready="true"]');
      const elapsed = performance.now() - start;
      assert.equal(await page.evaluate(() => performance.timeOrigin), origin, 'Full reload');
      assert.equal(await button.textContent(), '1', 'Fast Refresh lost component state');
      return Math.round(elapsed);
    }

    const first = await edit('first edit', names);
    const text = await edit('second edit', names);
    const icon = mode === 'none' ? null : await edit('second edit', [...names.slice(0, -1), replacements[round]]);
    assert.deepEqual(errors, []);
    return { round: round + 1, mode, initial: Math.round(initial), jsBytes, first, text, icon };
  } catch (error) {
    console.error(log.slice(-3000));
    throw error;
  } finally {
    server.kill('SIGTERM');
    await page.close();
    await exited;
    await rm(app, { recursive: true, force: true });
  }
}

const entries = await readFile(join(react, 'dist/w400.js'), 'utf8');
const catalog = (entries.match(/from ['"]\.\/icons\//g) ?? []).length;
assert(catalog > BASE_ICONS.length, 'Run pnpm run build:react first.');
const output = resolve(dir, '../../tmp');
await mkdir(output, { recursive: true });
await mkdir(join(dir, 'tmp'), { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const work = await mkdtemp(join(dir, 'tmp/next-hmr-'));
try {
  const installed = join(work, 'node_modules', pkg);
  await mkdir(installed, { recursive: true });
  await cp(join(react, 'package.json'), join(installed, 'package.json'));
  await cp(join(react, 'dist'), join(installed, 'dist'), { recursive: true });
  const info = { bundler, next: require('next/package.json').version, react: require('react/package.json').version,
    node: process.version, chrome: browser.version(), catalog };
  console.log(info);
  const results: Awaited<ReturnType<typeof trial>>[] = [];
  for (let round = 0; round < replacements.length; round++) {
    for (let index = 0; index < modes.length; index++) {
      const mode = modes[(round + index) % modes.length];
      const result = await trial(browser, work, mode, round);
      results.push(result);
      console.log(JSON.stringify(result));
    }
  }
  await writeFile(join(output, 'next-hmr-' + bundler + '.json'), JSON.stringify({ ...info, results }, null, 2));
  const summary = modes.map(mode => {
    const rows = results.filter(row => row.mode === mode);
    function times(key: 'initial' | 'first' | 'text' | 'icon' | 'jsBytes') {
      return range(rows.map(row => row[key]).filter(sample => sample != null));
    }
    return { mode, 'initial ms': times('initial'), 'first HMR ms': times('first'),
      'text HMR ms': times('text'), 'icon HMR ms': times('icon'), 'script bytes': times('jsBytes') };
  });
  console.table(summary);
  if (process.env.GITHUB_STEP_SUMMARY) {
    const report = [
      `### Next.js ${info.next} Fast Refresh with ${bundler}`,
      '',
      `Median [min..max] of ${replacements.length} runs per mode. ${BASE_ICONS.length} icons from ${catalog} modules. React ${info.react}, Chrome ${info.chrome}.`,
      '',
      '| Imports | Initial ms | First edit ms | Text edit ms | Icon swap ms | Script bytes |',
      '|---|---:|---:|---:|---:|---:|',
      ...summary.map(row => '| ' + Object.values(row).join(' | ') + ' |'),
      '',
      'Only optimized enables optimizePackageImports. Deep imports use icons/* directly. None renders no icons.',
      'Chrome checks the DOM once per frame. Script bytes only count requests initiated by scripts.',
      '',
    ];
    await appendFile(process.env.GITHUB_STEP_SUMMARY, report.join('\n') + '\n');
  }
} finally {
  await browser.close();
  await rm(work, { recursive: true, force: true });
}
