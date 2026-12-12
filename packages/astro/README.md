# Material Symbols SVG for Astro

Render Google Material Symbols as inline SVGs in Astro 5, 6, or 7. Import icons in the frontmatter of an `.astro` file.

<!-- generated:overview -->
**3,949 icons** · 3 styles · 7 weights · Regular and filled shapes · TypeScript

[Browse icons](https://material-symbols-svg.com/) · [Import guide](#import-guide) · [Props](#component-props) · [IDE preview](#ide-preview) · [Performance](#performance)
<!-- /generated:overview -->

## Installation

```sh
npm install @material-symbols-svg/astro
# or
pnpm add @material-symbols-svg/astro
# or
yarn add @material-symbols-svg/astro
```

## Quick start

```astro
---
import { Home, Search } from '@material-symbols-svg/astro';
import { FavoriteFill } from '@material-symbols-svg/astro/rounded/w700';
---

<nav>
  <a href="/"><Home /> Home</a>
  <a href="/search"><Search size={20} /> Search</a>
  <a href="/favorites"><FavoriteFill color="crimson" /> Favorites</a>
</nav>
```

<!-- generated:guide -->
## Import guide

Start with the package root for Outlined icons at weight 400. Add `/rounded` or `/sharp` to change the style. You can also spell out the default with `/outlined`.

Choose weights from **100 to 700** in steps of 100. There are two ways to select a weight.

- **One weight for several icons** — put the weight in the import path, as in `/w500`. The component name stays `HomeFill`.
- **Several weights of one icon** — import from `/icons/home` and put the weight in the name, as in `HomeFillW500`.

| Import | Style | Weight |
| --- | --- | ---: |
| `import { Home } from '@material-symbols-svg/astro'` | Outlined | 400 |
| `import { HomeFill } from '@material-symbols-svg/astro/w500'` | Outlined | 500 |
| `import { Home } from '@material-symbols-svg/astro/rounded'` | Rounded | 400 |
| `import { HomeFill } from '@material-symbols-svg/astro/sharp/w700'` | Sharp | 700 |
| `import { HomeW200 } from '@material-symbols-svg/astro/icons/home'` | Outlined | 200 |
| `import { HomeFillW500 } from '@material-symbols-svg/astro/rounded/icons/home'` | Rounded | 500 |

Individual modules use kebab-case filenames. For example, `arrow_forward` becomes `ArrowForward` in code and `arrow-forward` in the path.

```ts
import { ArrowForward } from '@material-symbols-svg/astro/icons/arrow-forward';
import { Home, HomeFillW700 } from '@material-symbols-svg/astro/icons/home';
```

Here `Home` is an alias for `HomeW400`. The same rule applies to `HomeFill` and `HomeFillW400`.

## Component props

| Prop | Type | Default | What it controls |
| --- | --- | --- | --- |
| `size` | `number` or `string` | `24` | Sets both width and height. |
| `color` | `string` | Inherited | Sets the color used by `currentColor`. |
| `fill` | `string` | `currentColor` on the path | Overrides the SVG paint. |
| `class` | `string` | — | Adds CSS classes to the SVG. |
| `title` | `string` | — | Adds an SVG `<title>` element. |

**Shape and color are separate.** Use `HomeFill` for the filled shape. Use `color` to tint either shape. Setting `fill="none"` can make the path invisible.

Pass standard SVG attributes directly. The package exports `IconProps` and `MaterialSymbolsComponent` for TypeScript.

## IDE preview

Hover over `HomeFillW700` in a TypeScript file in VS Code to see the actual icon at weight 700. The SVG preview is embedded in the type declarations and works offline.

<img src="https://raw.githubusercontent.com/k-s-h-r/material-symbols-svg/main/docs/images/vscode-icon-preview.png" width="562" alt="VS Code hover showing the filled Home icon at weight 700 in the Outlined style" />

## Performance

### Tree-shaking best practices

Use named imports. In a production build, a bundler that supports tree shaking can drop unused icons, weights, and fills. In an [esbuild test](https://github.com/k-s-h-r/material-symbols-svg/blob/main/scripts/tree-shaking.test.ts), importing `Home` and `SearchFillW700` retained just those two SVG paths.

### Development and hot reload

A root or weight import can make the dev server process the entire catalog. If startup is slow, try individual imports like `@material-symbols-svg/astro/icons/home`. The impact on hot updates depends on the bundler and the edit.

[Compare startup and update times](https://github.com/k-s-h-r/material-symbols-svg#development-performance)
<!-- /generated:guide -->

### Astro configuration

If Astro reports an unknown file extension for `dist/icon.astro`, let Vite compile the package. Add this setting to `astro.config.mjs`.

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  vite: { ssr: { noExternal: ['@material-symbols-svg/astro'] } },
});
```

## Related packages

<!-- generated:packages -->
[React](https://www.npmjs.com/package/@material-symbols-svg/react) · [React Native](https://www.npmjs.com/package/@material-symbols-svg/react-native) · [Vue](https://www.npmjs.com/package/@material-symbols-svg/vue) · [Svelte](https://www.npmjs.com/package/@material-symbols-svg/svelte) · [Solid 2](https://www.npmjs.com/package/@material-symbols-svg/solid) · [Metadata](https://www.npmjs.com/package/@material-symbols-svg/metadata)
<!-- /generated:packages -->

## License

[Apache-2.0](https://github.com/k-s-h-r/material-symbols-svg/blob/main/LICENSE). Icons by [Google Material Symbols](https://fonts.google.com/icons). Component design inspired by [Lucide](https://lucide.dev/).
