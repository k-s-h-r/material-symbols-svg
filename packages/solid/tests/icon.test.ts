import { render } from '@solidjs/web';
import { createComponent, createSignal, flush } from 'solid-js';
import { onTestFinished, expect, it, vi } from 'vitest';
import createMaterialIcon, { type IconProps } from '../src/createMaterialIcon';

const Icon = createMaterialIcon('home', 'M1 2Z');

function mount(props: IconProps = {}): SVGSVGElement {
  const container = document.createElement('div');
  const dispose = render(() => createComponent(Icon, props), container);
  onTestFinished(dispose);
  flush();
  return container.querySelector('svg')!;
}

it('renders a decorative SVG using currentColor', () => {
  const svg = mount();
  expect(svg).toBeInstanceOf(SVGSVGElement);
  expect(svg.getAttribute('viewBox')).toBe('0 -960 960 960');
  expect(svg.getAttribute('width')).toBe('24');
  expect(svg.getAttribute('height')).toBe('24');
  expect(svg.getAttribute('aria-hidden')).toBe('true');
  expect(svg.querySelector('path')?.getAttribute('d')).toBe('M1 2Z');
  expect(svg.querySelector('path')?.getAttribute('fill')).toBe('currentColor');
});

it.each<IconProps>([
  { 'aria-label': 'Home' }, { 'aria-labelledby': 'name' }, { role: 'img' }, { title: 'Home' },
])('exposes accessible icons %o', props => {
  const svg = mount(props);
  expect(svg.hasAttribute('aria-hidden')).toBe(false);
  if (props.title) {
    expect(svg.querySelector('title')?.textContent).toBe('Home');
    expect(svg.querySelector('title')?.namespaceURI).toBe(svg.namespaceURI);
  }
});

it('renders children once and respects explicit hiding', () => {
  const desc = document.createElementNS('http://www.w3.org/2000/svg', 'desc');
  const svg = mount({ children: desc });
  expect(svg.lastElementChild).toBe(desc);
  expect(svg.hasAttribute('aria-hidden')).toBe(false);
  expect(mount({ title: 'Home', 'aria-hidden': 'true' }).getAttribute('aria-hidden')).toBe('true');
});

it('forwards refs, classes, attributes and event handlers', () => {
  const ref = vi.fn();
  const onClick = vi.fn();
  const svg = mount({ ref, onClick, id: 'example', class: 'custom' });
  expect(ref.mock.calls[0][0]).toBe(svg);
  expect(svg.id).toBe('example');
  expect(svg.getAttribute('class')).toBe('material-symbols material-symbols_home custom');
  svg.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  expect(onClick).toHaveBeenCalledOnce();
});

it.each([{ opacity: 0.5 }, 'opacity:0.5'])('merges color with style %o', style => {
  const svg = mount({ color: 'red', style });
  expect(svg.style.color).toBe('red');
  expect(svg.style.opacity).toBe('0.5');
});

it('updates size, fill and title from a signal', () => {
  const [active, setActive] = createSignal(false);
  const svg = mount({
    get size() { return active() ? '2em' : 20; },
    get fill() { return active() ? 'blue' : undefined; },
    get title() { return active() ? 'Home' : undefined; },
  });
  expect(svg.getAttribute('width')).toBe('20');
  setActive(true);
  flush();
  expect(svg.getAttribute('height')).toBe('2em');
  expect(svg.getAttribute('fill')).toBe('blue');
  expect(svg.querySelector('path')?.hasAttribute('fill')).toBe(false);
  expect(svg.querySelector('title')?.textContent).toBe('Home');
  expect(svg.hasAttribute('aria-hidden')).toBe(false);
});
