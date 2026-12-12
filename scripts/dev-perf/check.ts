import { spawnSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { BASE_ICONS } from '../dev-icons.ts';
import { frameworks } from '../frameworks.ts';

const { values: { smoke } } = parseArgs({ options: { smoke: { type: 'boolean' } } });
const multiple = smoke ? 5 : BASE_ICONS.length;
const measure = fileURLToPath(new URL('./measure.ts', import.meta.url));

console.log(smoke ? 'Reduced catalog smoke check' : 'Development import check');
console.log('Package     \tImport\tUsed\tLoaded\tUnused\tTime (ms)');
for (const framework of frameworks) {
  const dir = resolve('packages', framework, 'dist/icons');
  const files = await readdir(dir).catch((): string[] => []);
  if (files.filter(file => file.endsWith('.js')).length <= multiple) {
    console.error(`${framework}: missing or limited dist. Run pnpm run build first.`);
    process.exitCode = 1;
    continue;
  }
  for (const count of [1, multiple]) {
    for (const mode of ['root', 'deep']) {
      const args = ['--import', 'tsx', measure, framework, mode, String(count)];
      const result = spawnSync(process.execPath, args, { stdio: 'inherit' });
      if (result.error) throw result.error;
      if (result.status !== 0) {
        console.error(`${framework} ${mode} (${count} icons) failed`);
        process.exitCode = 1;
      }
    }
  }
}
