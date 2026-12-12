import { relative, resolve, sep } from 'node:path';
import { BASE_ICONS, toKebabCase } from '../dev-icons.ts';
import { frameworks } from '../frameworks.ts';

const [target, mode, count] = process.argv.slice(2);
const framework = frameworks.find(name => name === target);
const names = BASE_ICONS.slice(0, Number(count));
if (!framework || (mode !== 'root' && mode !== 'deep') || !names.length || names.length !== Number(count)) {
  throw new Error('Expected a framework, root or deep, and a valid icon count.');
}

const pkg = `@material-symbols-svg/${framework}`;
const imports = mode === 'root'
  ? `import { ${names.join(', ')} } from '${pkg}';`
  : names.map(name => `import { ${name} } from '${pkg}/icons/${toKebabCase(name)}';`).join('\n');
const source = `${imports}\nexport default [${names.join(', ')}];`;
const { ms, files } = framework === 'react-native'
  ? await (await import('./metro.ts')).measureMetro(source)
  : await (await import('./vite.ts')).measureVite(framework, source);

const dist = resolve('packages', framework, 'dist');
const icons = new Set(files
  .map(file => relative(dist, file).split(sep).join('/'))
  .filter(file => /^(?:(?:rounded|sharp)\/)?icons\/[^/]+\.js$/.test(file)));
const expected = names.map(name => `icons/${toKebabCase(name)}.js`);
const missing = expected.filter(file => !icons.has(file));
const extra = [...icons].filter(file => !expected.includes(file));
console.log([framework.padEnd(12), mode, names.length, icons.size, extra.length, ms.toFixed(1)].join('\t'));
if (missing.length || (mode === 'deep' && extra.length)) {
  throw new Error(`Missing: ${missing.join(', ') || 'none'}. Unexpected: ${extra.slice(0, 5).join(', ') || 'none'}`);
}
