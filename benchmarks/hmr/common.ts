import type { Page } from 'playwright-core';
import { toKebabCase } from '../../scripts/dev-icons.ts';

export const modes = ['none', 'root', 'deep'] as const;
export type Mode = typeof modes[number];
export const replacements = ['Add', 'Edit', 'Mail', 'Delete', 'Download'];

export function importsFor(pkg: string, mode: Mode | 'optimized', names: string[]): string {
  if (mode === 'none') return '';
  if (mode === 'deep') {
    return names.map(name => `import { ${name} } from '${pkg}/icons/${toKebabCase(name)}';`).join('\n');
  }
  return `import { ${names.join(', ')} } from '${pkg}';`;
}

export function range(samples: number[]): string {
  if (!samples.length) return '-';
  const times = [...samples].sort((a, b) => a - b);
  return `${times[Math.floor(times.length / 2)]} [${times[0]}..${times.at(-1)}]`;
}

export async function rendered(page: Page, label: string, names: string[], selector = 'main'): Promise<void> {
  await page.waitForFunction(({ label, icons, selector }) => {
    const root = document.querySelector(selector);
    if (root?.querySelector('span')?.textContent !== label) return false;
    const drawings = root.querySelectorAll('svg');
    return drawings.length === icons.length && icons.every((name, index) =>
      drawings[index].classList.contains('material-symbols_' + name) &&
      drawings[index].querySelector('path')?.getAttribute('d'));
  }, { label, selector, icons: names.map(name => toKebabCase(name).replaceAll('-', '_')) });
}
