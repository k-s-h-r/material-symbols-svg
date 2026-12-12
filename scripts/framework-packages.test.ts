import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { build } from 'esbuild';
import { frameworks } from './frameworks.ts';
import { createEmptyIconPaths, getIconPaths, WEIGHTS } from './templates/common.ts';
import { generateIconFileContent as generateReactIcon } from './templates/react-template.ts';

const root = JSON.parse(readFileSync('package.json', 'utf8'));

test('the build covers every component package and generator template', () => {
  const packages = readdirSync('packages', { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name !== 'metadata' && !entry.name.startsWith('.'))
    .map(entry => entry.name);
  const templates = readdirSync('scripts/templates')
    .filter(file => file.endsWith('-template.ts'))
    .map(file => file.slice(0, -'-template.ts'.length));
  assert.deepEqual(packages.sort(), [...frameworks].sort(), 'Register component packages in scripts/frameworks.ts');
  assert.deepEqual(templates.sort(), [...frameworks].sort(), 'Provide a matching <framework>-template.ts');
});

for (const framework of frameworks) {
  const directory = join('packages', framework);
  const pkg = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8'));

  test(`${framework} embeds an SVG preview for each available icon variant`, async () => {
    const { generateIconFileContent } = await import(`./templates/${framework}-template.ts`);
    const paths = getIconPaths('home', 'outlined');
    const source: string = generateIconFileContent('home', 'outlined', paths, false);
    const previews = [...source.matchAll(/@preview !\[img\]\(data:image\/svg\+xml,([^\s()]+)\)/g)];
    const expected = [paths.regular, paths.filled].flatMap(variant => WEIGHTS.map(weight => variant[weight]));
    assert.equal(previews.length, expected.length);
    for (const [index, match] of previews.entries()) {
      const svg = decodeURIComponent(match[1]);
      assert.match(svg, /^<svg .*width=["']24["'] height=["']24["']/);
      const path = svg.match(/ d=["']([^"']+)["']/)?.[1];
      assert.ok(path);
      assert.equal(path.replace(/,/g, ' '), expected[index]?.replace(/,/g, ' '));
    }

    assert.doesNotMatch(source, /@deprecated/);
    const removed = generateIconFileContent('backup', 'outlined', createEmptyIconPaths('backup', '0.51.0'), true);
    assert.equal(removed.match(/@deprecated Removed from Material Symbols in v0\.51\.0/g)?.length, 14);
    assert.match(removed, /@removed/);
    assert.doesNotMatch(removed, /@preview/);
  });

  test(`${framework} publishes the component distribution and repository metadata`, () => {
    assert.equal(pkg.name, `@material-symbols-svg/${framework}`);
    assert.deepEqual([...pkg.files].sort(), ['LICENSE', 'README.md', 'dist']);
    assert.equal(pkg.author, root.author);
    assert.equal(pkg.license, root.license);
    assert.equal(pkg.repository.directory, `packages/${framework}`);
    assert.equal(pkg.repository.url, root.repository.url);
    assert.equal(new URL(pkg.homepage).href, new URL(root.homepage).href);
    assert.deepEqual(pkg.bugs, root.bugs);
  });

  test(`${framework} exports each style, weight and individual icon with types`, () => {
    const entries = pkg.exports;
    assert.equal(entries['./package.json'], './package.json');
    assert.equal(pkg.main, entries['.'].import);
    assert.equal(pkg.types, entries['.'].types);
    if (framework === 'react-native') assert.equal(pkg['react-native'], pkg.main);
    if (framework === 'svelte') assert.equal(pkg.svelte, pkg.main);

    function check(key: string, path: string): void {
      const entry = entries[key];
      assert.equal(entry?.import, path + '.js', key);
      assert.equal(entry.types, path + '.d.ts', key);
      if (framework === 'svelte') {
        assert.equal(entry.svelte, entry.import, key);
        assert.equal(entry.default, entry.import, key);
      }
    }

    for (const style of ['', '/outlined', '/rounded', '/sharp']) {
      const key = '.' + style;
      const dist = './dist' + (style === '/outlined' ? '' : style);
      check(key, dist + (framework === 'astro' || framework === 'svelte' ? '/index' : '/w400'));
      check(key + '/icons/*', dist + '/icons/*');
      for (const weight of WEIGHTS) check(key + '/w' + weight, dist + '/w' + weight);
    }
  });
}

test('removed icons warn on first render in development and stay empty in production', async () => {
  const resolveDir = resolve('packages/react');
  const require = createRequire(join(resolveDir, 'package.json'));
  const { createElement } = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const source = generateReactIcon('backup', 'outlined', createEmptyIconPaths('backup', '0.51.0'), true, {
    createIconPath: './src/createMaterialIcon',
  });

  for (const mode of ['development', 'production']) {
    const { outputFiles } = await build({
      stdin: { contents: source, resolveDir, loader: 'ts' },
      bundle: true,
      external: ['react'],
      format: 'cjs',
      minify: true,
      define: { 'process.env.NODE_ENV': JSON.stringify(mode) },
      write: false,
    });
    const code = outputFiles[0].text;
    const messages: string[] = [];
    const module: { exports: Record<string, unknown> } = { exports: {} };
    runInNewContext(code, { module, require, console: { warn: (msg: string) => messages.push(msg) } });
    assert.equal(messages.length, 0);
    for (const name of ['Backup', 'Backup', 'BackupFillW700']) {
      const svg = renderToStaticMarkup(createElement(module.exports[name]));
      assert.match(svg, /<path d=""/);
      assert.equal(messages.length, mode === 'development' ? 1 : 0);
    }
    if (mode === 'development') {
      assert.match(messages[0], /Backup.*0\.51\.0/);
    } else {
      assert.doesNotMatch(code, /console\.warn|Removed from Material Symbols/);
    }
  }
});
