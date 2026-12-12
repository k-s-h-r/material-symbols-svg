# Material Symbols SVG metadata

Build an icon picker, search by keyword, or render SVG paths directly. This package contains JSON data for Google Material Symbols and has no framework dependency.

[Browse icons](https://material-symbols-svg.com/) · [Package exports](#package-exports) · [Data types](#data-types)

## Installation

```sh
npm install @material-symbols-svg/metadata
# or
pnpm add @material-symbols-svg/metadata
# or
yarn add @material-symbols-svg/metadata
```

## Find an icon

The examples use Node.js 24 ES modules with JSON import attributes. The package root exports the icon index, keyed by the original snake_case names.

```js
import icons from '@material-symbols-svg/metadata' with { type: 'json' };

const arrow = icons.arrow_forward;
console.log(arrow.iconName); // ArrowForward
console.log(arrow.categories);

const query = 'home';
const matches = Object.values(icons).filter(icon =>
  icon.name.includes(query) || icon.searchTerms?.some(term => term.includes(query))
);
console.log(matches.map(icon => icon.iconName));
```

## Read SVG paths

Use the original icon name after `/paths/` and omit the file extension. Import just the path file if you already know the name.

```js
import home from '@material-symbols-svg/metadata/paths/home' with { type: 'json' };

const outline = home.outlined.outline.w400;
const filled = home.rounded.fill.w700;

for (const path of [outline, filled]) {
  console.log(`<svg viewBox="0 -960 960 960"><path d="${path}" /></svg>`);
}
```

The first key selects the style (`outlined`, `rounded`, or `sharp`). The second key selects the shape (`outline` or `fill`). Each weight from `w100` to `w700` maps to a path string for the SVG `d` attribute. Use `viewBox="0 -960 960 960"`.

## Package exports

| Import path | Contents |
| --- | --- |
| `@material-symbols-svg/metadata` | Current icon index with names, categories, and optional search terms |
| `@material-symbols-svg/metadata/icon-index.json` | Same index as the root |
| `@material-symbols-svg/metadata/paths/arrow_forward` | All available styles, shapes, and weights for one icon |
| `@material-symbols-svg/metadata/removed-icons.json` | Historical entries with their upstream removal versions |
| `@material-symbols-svg/metadata/update-history.json` | Catalog update history |

The path convention differs from the component packages. For example, the metadata key `arrow_forward` corresponds to the component `ArrowForward` in `/icons/arrow-forward`.

## Data types

Use these types to describe the JSON in your app.

```ts
type IconEntry = {
  name: string;
  iconName: string;
  categories: string[];
  searchTerms?: string[];
};

type IconIndex = Record<string, IconEntry>;
type RemovedIconIndex = Record<string, Omit<IconEntry, 'searchTerms'> & {
  removedVersion: string;
}>;

type Style = 'outlined' | 'rounded' | 'sharp';
type Weight = 'w100' | 'w200' | 'w300' | 'w400' | 'w500' | 'w600' | 'w700';
type Paths = Partial<Record<Weight, string>>;
type IconPathData = Partial<Record<Style, { outline: Paths; fill: Paths }>>;
```

## Component packages

<!-- generated:packages -->
[React](https://www.npmjs.com/package/@material-symbols-svg/react) · [React Native](https://www.npmjs.com/package/@material-symbols-svg/react-native) · [Vue](https://www.npmjs.com/package/@material-symbols-svg/vue) · [Svelte](https://www.npmjs.com/package/@material-symbols-svg/svelte) · [Solid 2](https://www.npmjs.com/package/@material-symbols-svg/solid) · [Astro](https://www.npmjs.com/package/@material-symbols-svg/astro)
<!-- /generated:packages -->

## License

[Apache-2.0](https://github.com/k-s-h-r/material-symbols-svg/blob/main/LICENSE). Icons by [Google Material Symbols](https://fonts.google.com/icons).
