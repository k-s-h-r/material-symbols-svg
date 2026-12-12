import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { build } from 'esbuild';
import { frameworks } from './frameworks.ts';

function examples(file: string): string[] {
  const markdown = readFileSync(file, 'utf8');
  const snippets = markdown.matchAll(/`{3}[^\n]*\n([\s\S]*?)`{3}|`(import [^\n`]+)`/g);
  return Array.from(snippets, match => match[1] ?? match[2]);
}

const rootExamples = examples('README.md');

for (const framework of frameworks) {
  test(`${framework} README imports resolve against the built package`, async () => {
    const resolveDir = resolve('packages', framework);
    const pkg: { name: string; peerDependencies: Record<string, string> } =
      JSON.parse(readFileSync(join(resolveDir, 'package.json'), 'utf8'));
    const samples = examples(join(resolveDir, 'README.md'));
    const packageName = new RegExp(`['"]${pkg.name}[/'"]`);
    samples.push(...rootExamples.filter(code => packageName.test(code)));
    const entries: string[] = [];

    // Each code fence or table cell is an independent example. Bundle them together
    // so esbuild only has to traverse the package once, even for full builds.
    for (const [index, code] of samples.entries()) {
      const imports = code.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"](@material-symbols-svg\/[^'"]+)['"]/g);
      for (const [, names, source] of imports) {
        assert.ok(source === pkg.name || source.startsWith(pkg.name + '/'), source);
        for (const name of names.split(',').map(value => value.trim()).filter(Boolean)) {
          const [symbol, local = symbol] = name.split(/\s+as\s+/);
          entries.push(`export { ${symbol} as sample${index}_${local} } from '${source}';`);
        }
      }
    }
    assert.ok(entries.length, 'Expected named imports in the README');
    await build({
      stdin: { resolveDir, contents: entries.join('\n') },
      external: [...Object.keys(pkg.peerDependencies), '*.astro', '*.svelte'],
      bundle: true,
      format: 'esm',
      write: false,
    });
  });
}

test('metadata README examples load the index and render both SVG paths', () => {
  const cwd = resolve('packages/metadata');
  const readme = readFileSync(join(cwd, 'README.md'), 'utf8');
  const require = createRequire(join(cwd, 'package.json'));
  for (const [, source] of readme.matchAll(/`(@material-symbols-svg\/metadata[^`]*)`/g)) {
    require.resolve(source);
  }
  const output = Array.from(readme.matchAll(/`{3}js\n([\s\S]*?)`{3}/g), ([, code]) =>
    execFileSync(process.execPath, ['--input-type=module', '--eval', code], { cwd, encoding: 'utf8' })
  ).join('\n');
  assert.match(output, /ArrowForward/);
  assert.equal(output.match(/<path d="M[^"]+"/g)?.length, 2);
});
