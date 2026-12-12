# Material Symbols SVG for Solid 2

Use Google Material Symbols as inline SVG components in Solid 2. The same imports work in the browser and during server rendering.

## Installation

In a Solid 2 app with `solid-js` and `@solidjs/web` installed, run

```sh
npm install @material-symbols-svg/solid
```

For TypeScript, set `jsx` to `preserve` and `jsxImportSource` to `@solidjs/web` in your compiler options.

## Usage

```tsx
import { Home } from '@material-symbols-svg/solid';
import { FavoriteFill } from '@material-symbols-svg/solid/rounded/w700';
import { SearchW300 } from '@material-symbols-svg/solid/sharp/icons/search';

export function Navigation() {
  return (
    <nav>
      <a href="/"><Home /> Home</a>
      <a href="/favorites"><FavoriteFill color="crimson" size={20} /> Favorites</a>
      <a href="/search" aria-label="Search"><SearchW300 /></a>
    </nav>
  );
}
```

The default style is Outlined and the default weight is 400. Choose a style with `/outlined`, `/rounded` or `/sharp`. Append a weight from `/w100` through `/w700` in steps of 100. Individual modules such as `/icons/home` export `Home`, `HomeFill` and their weighted variants such as `HomeW300` and `HomeFillW700`.

See the [development benchmarks](https://github.com/k-s-h-r/material-symbols-svg#development-performance) for Solid on Vite with no icons, ten root imports and ten individual imports.

## SVG props

- `size` sets width and height. It accepts a number or a CSS length and defaults to 24.
- Icons inherit the text color. Set `color` to override it while keeping other inline styles.
- `fill` sets the SVG paint. Use the `Fill` component variant to change the icon shape.
- Pass SVG attributes, `class`, `style`, event handlers and `ref` directly to the component. The package exports `IconProps` and `MaterialSymbolsComponent` for TypeScript.

Decorative icons have `aria-hidden="true"` by default. A title, role, ARIA attribute or child content removes that default. Use a label for an icon that conveys meaning on its own.

```tsx
import { Check } from '@material-symbols-svg/solid';

export function Saved() {
  return <Check role="img" title="Saved" color="green" style={{ opacity: 0.9 }} />;
}
```

## Related Packages

- **@material-symbols-svg/react** - React components (Outlined / Rounded / Sharp)
  - [npm](https://www.npmjs.com/package/@material-symbols-svg/react) | [GitHub](../react)
- **@material-symbols-svg/vue** - Vue components (Outlined / Rounded / Sharp)
  - [npm](https://www.npmjs.com/package/@material-symbols-svg/vue) | [GitHub](../vue)
- **@material-symbols-svg/solid** - Solid 2 components (Outlined / Rounded / Sharp)
  - [npm](https://www.npmjs.com/package/@material-symbols-svg/solid) | [GitHub](../solid)
- **@material-symbols-svg/svelte** - Svelte components (Outlined / Rounded / Sharp)
  - [npm](https://www.npmjs.com/package/@material-symbols-svg/svelte) | [GitHub](../svelte)
- **@material-symbols-svg/astro** - Astro components (Outlined / Rounded / Sharp)
  - [npm](https://www.npmjs.com/package/@material-symbols-svg/astro) | [GitHub](../astro)
- **@material-symbols-svg/react-native** - React Native components (Outlined / Rounded / Sharp)
  - [npm](https://www.npmjs.com/package/@material-symbols-svg/react-native) | [GitHub](../react-native)
