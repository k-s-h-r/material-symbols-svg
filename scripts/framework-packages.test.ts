import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { frameworks } from './frameworks.ts';
import { createEmptyIconPaths, getIconPaths, WEIGHTS } from './templates/common.ts';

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

    const removed = generateIconFileContent('removed', 'outlined', createEmptyIconPaths('removed'), true);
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
