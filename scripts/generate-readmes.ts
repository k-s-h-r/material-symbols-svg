import { readFileSync, writeFileSync } from 'node:fs';
import { frameworks, type Framework } from './frameworks.ts';

const check = process.argv.includes('--check');
const index: Record<string, unknown> = JSON.parse(readFileSync('packages/metadata/icon-index.json', 'utf8'));
const count = Object.keys(index).length.toLocaleString('en-US');
const guide = readFileSync('scripts/templates/readme-guide.md', 'utf8').trim();
const labels: Record<Framework | 'metadata', string> = {
  react: 'React',
  'react-native': 'React Native',
  vue: 'Vue',
  svelte: 'Svelte',
  solid: 'Solid 2',
  astro: 'Astro',
  metadata: 'Metadata',
};

function update(file: string, sections: Record<string, string>): void {
  const original = readFileSync(file, 'utf8');
  let result = original;
  for (const [name, content] of Object.entries(sections)) {
    const start = `<!-- generated:${name} -->`;
    const end = `<!-- /generated:${name} -->`;
    const from = result.indexOf(start);
    const to = result.indexOf(end);
    if (from < 0 || to < from) throw new Error(`Missing ${name} markers in ${file}`);
    result = result.slice(0, from + start.length) + '\n' + content + '\n' + result.slice(to);
  }
  if (result === original) return;
  if (check) {
    console.error(`${file} is out of date. Run pnpm run generate:readmes.`);
    process.exitCode = 1;
  } else {
    writeFileSync(file, result);
  }
}

function relatedPackages(current: Framework | 'metadata'): string {
  return Object.entries(labels)
    .filter(([name]) => name !== current)
    .map(([name, label]) => `[${label}](https://www.npmjs.com/package/@material-symbols-svg/${name})`)
    .join(' · ');
}

function importGuide(framework: Framework): string {
  const native = framework === 'react-native';
  const classProp = framework === 'react' ? 'className' : 'class';
  const extraProps = native
    ? '| `testID` | `string` | — | Identifies the SVG in native tests. |'
    : `| \`${classProp}\` | \`string\` | — | Adds CSS classes to the SVG. |
| \`title\` | \`string\` | — | Adds an SVG \`<title>\` element. |`;
  const attributes = native
    ? 'The component forwards `SvgProps` and refs to `Svg` from `react-native-svg`.'
    : 'Pass standard SVG attributes directly.';
  return guide
    .replace(/{{package}}/g, `@material-symbols-svg/${framework}`)
    .replace('{{colorDefault}}', native ? '—' : 'Inherited')
    .replace('{{fillType}}', native ? '`SvgProps["fill"]`' : '`string`')
    .replace('{{extraProps}}', extraProps)
    .replace('{{attributes}}', attributes);
}

for (const framework of frameworks) {
  update(`packages/${framework}/README.md`, {
    overview: `**${count} icons** · 3 styles · 7 weights · Regular and filled shapes · TypeScript

[Browse icons](https://material-symbols-svg.com/) · [Import guide](#import-guide) · [Props](#component-props) · [IDE preview](#ide-preview) · [Performance](#performance)`,
    guide: importGuide(framework),
    packages: relatedPackages(framework),
  });
}

update('packages/metadata/README.md', { packages: relatedPackages('metadata') });
update('README.md', {
  catalog: `**${count} icons** · Outlined, Rounded, and Sharp · 7 weights · Regular and filled shapes · TypeScript`,
});
