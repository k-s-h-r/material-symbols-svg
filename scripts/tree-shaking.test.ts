import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { build } from 'esbuild';
import { frameworks } from './frameworks.ts';
import { getIconPaths } from './templates/common.ts';

const home = getIconPaths('home', 'outlined');
const search = getIconPaths('search', 'outlined');
const paths = [home, search].flatMap(icon => [
  ...Object.values(icon.regular),
  ...Object.values(icon.filled),
]);

for (const framework of frameworks) {
  test(`${framework} bundles only the imported icon weights and fills`, async () => {
    const resolveDir = resolve('packages', framework);
    const pkg = JSON.parse(readFileSync(join(resolveDir, 'package.json'), 'utf8'));
    const { outputFiles } = await build({
      stdin: {
        resolveDir,
        contents: `
          export { Home } from '${pkg.name}/icons/home';
          export { SearchFillW700 } from '${pkg.name}/icons/search';
        `,
      },
      external: [...Object.keys(pkg.peerDependencies), '*.astro', '*.svelte'],
      bundle: true,
      format: 'esm',
      minify: true,
      write: false,
    });

    const code = outputFiles[0].text;
    const retained = paths.filter(path => path && code.includes(JSON.stringify(path)));
    assert.deepEqual(new Set(retained), new Set([home.regular[400], search.filled[700]]));
  });
}
