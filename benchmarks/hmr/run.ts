import assert from 'node:assert/strict';
import { appendFile, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { BASE_ICONS } from '../../scripts/dev-icons.ts';
import { frameworks, type Framework } from '../../scripts/frameworks.ts';
import { modes as standardModes, range, replacements } from './common.ts';
import { measureWeb } from './web.ts';

const dir = import.meta.dirname;
process.chdir(resolve(dir, '../..'));
process.env.ASTRO_TELEMETRY_DISABLED = '1';
const selected = process.argv.slice(2);
for (const name of selected) assert(frameworks.some(f => f === name), 'Unknown framework: ' + name);
const targets = selected.length ? frameworks.filter(f => selected.includes(f)) : frameworks;
await mkdir('tmp', { recursive: true });
await mkdir(join(dir, 'tmp'), { recursive: true });
const browser = targets.some(f => f !== 'react-native') ? await chromium.launch({ channel: 'chrome' }) : null;

async function benchmark(framework: Framework, work: string) {
  const pkg = resolve('packages', framework);
  const entries = await readFile(join(pkg, 'dist/w400.js'), 'utf8');
  const catalog = (entries.match(/from ['"]\.\/icons\//g) ?? []).length;
  assert(catalog > BASE_ICONS.length, 'Run pnpm run build first.');
  const native = framework === 'react-native';
  if (!native) {
    const installed = join(work, 'node_modules/@material-symbols-svg', framework);
    await mkdir(installed, { recursive: true });
    await cp(join(pkg, 'package.json'), join(installed, 'package.json'));
    await cp(join(pkg, 'dist'), join(installed, 'dist'), {
      recursive: true,
      filter: path => !['metadata', 'rounded', 'sharp'].includes(basename(path)) && !path.endsWith('.d.ts'),
    });
  }
  const info = { framework, catalog, node: process.version, chrome: native ? undefined : browser!.version() };
  console.log(info);
  const modes = framework === 'svelte' ? [...standardModes, 'deep-excluded'] as const : standardModes;
  async function trial(mode: typeof modes[number], round: number) {
    const replacement = replacements[round];
    if (framework === 'react-native') {
      assert(mode !== 'deep-excluded');
      const { measureNative } = await import('../../scripts/dev-perf/native-hmr.ts');
      return { round: round + 1, mode, ...await measureNative(mode, replacement), reloads: [] as string[], errors: [] };
    }
    return { round: round + 1, mode, ...await measureWeb(browser!, work, framework, mode, replacement) };
  }
  const results: Awaited<ReturnType<typeof trial>>[] = [];
  for (let round = 0; round < replacements.length; round++) {
    for (let index = 0; index < modes.length; index++) {
      const mode = modes[(round + index) % modes.length];
      console.log(framework, round + 1, mode);
      const result = await trial(mode, round);
      results.push(result);
      console.log(JSON.stringify(result));
    }
  }
  await writeFile('tmp/hmr-' + framework + '.json', JSON.stringify({ ...info, results }, null, 2));
  const summary = modes.map(mode => {
    const rows = results.filter(row => row.mode === mode);
    const times = (key: 'initial' | 'first' | 'text' | 'icon') => range(rows.map(row => row[key]).filter(t => t != null));
    return { mode, initial: times('initial'), first: times('first'), text: times('text'), icon: times('icon'),
      reloads: native ? '-' : rows.flatMap(row => row.reloads).length,
      errors: native ? '-' : rows.filter(row => row.errors.length).length };
  });
  console.table(summary);
  if (results.some(row => row.errors.length)) {
    console.warn(framework + ': browser exceptions occurred. Check the affected steps in the JSON before interpreting timings.');
  }
  if (process.env.GITHUB_STEP_SUMMARY) {
    const report = [
      '### ' + framework + (native ? ' (Metro iOS bundle and patch delivery)' : ' (Chrome DOM)'),
      '',
      'Median [min..max] in ms over ' + replacements.length + ' trials. ' + BASE_ICONS.length + ' icons from ' + catalog + ' modules, or none.',
      '',
      '| Imports | Initial | First edit | Text edit | Icon swap | Full reloads | Trials with browser errors |',
      '|---|---:|---:|---:|---:|---:|---:|',
      ...summary.map(row => '| ' + Object.values(row).join(' | ') + ' |'),
      '',
    ];
    await appendFile(process.env.GITHUB_STEP_SUMMARY, report.join('\n') + '\n');
  }
}

try {
  for (const framework of targets) {
    const work = await mkdtemp(join(dir, 'tmp/' + framework + '-'));
    try {
      await benchmark(framework, work);
    } finally {
      await rm(work, { recursive: true, force: true });
    }
  }
} finally {
  await browser?.close();
}
