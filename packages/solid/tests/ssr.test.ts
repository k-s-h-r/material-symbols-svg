import { renderToString } from '@solidjs/web';
import { createComponent } from 'solid-js';
import { expect, it } from 'vitest';
import createMaterialIcon from '../src/createMaterialIcon';

it('server renders SVG paths and escapes accessible titles', async () => {
  const Icon = createMaterialIcon('home', 'M1 2Z');
  const html = await renderToString(() => createComponent(Icon, { title: 'A & B < C' }));
  expect(html).toContain('<svg ');
  expect(html).toContain('d="M1 2Z"');
  expect(html).toContain('A &amp; B &lt; C');
  expect(html).not.toContain('aria-hidden');
});
