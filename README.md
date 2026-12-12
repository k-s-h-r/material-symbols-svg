# Material Symbols SVG

Material Symbols as framework components. This monorepo provides Google's Material Symbols as optimized components for React, Vue, Solid 2, Svelte, Astro, and React Native.

🌐 **[Documentation](https://material-symbols-svg.com/)**

## Features

- 🎨 **3,836+ Icons** - Complete Material Symbols collection
- ⚖️ **7 Weight Variants** - From 100 (thin) to 700 (bold)
- 🎭 **3 Style Variants** - Outlined, Rounded, and Sharp
- 🌳 **Optimized Imports** - Import only what you use
- 📦 **TypeScript Support** - Full type safety out of the box
- ⚡ **Optimized Performance** - SVG-based, bundler-friendly output

## Packages

| Package | Description | Links |
| --- | --- | --- |
| `@material-symbols-svg/react` | Material Symbols as React components | [npm](https://www.npmjs.com/package/@material-symbols-svg/react) · [README](./packages/react/README.md) |
| `@material-symbols-svg/vue` | Material Symbols as Vue components | [npm](https://www.npmjs.com/package/@material-symbols-svg/vue) · [README](./packages/vue/README.md) |
| `@material-symbols-svg/solid` | Material Symbols as Solid 2 components | [npm](https://www.npmjs.com/package/@material-symbols-svg/solid) · [README](./packages/solid/README.md) |
| `@material-symbols-svg/svelte` | Material Symbols as Svelte components | [npm](https://www.npmjs.com/package/@material-symbols-svg/svelte) · [README](./packages/svelte/README.md) |
| `@material-symbols-svg/astro` | Material Symbols as Astro components | [npm](https://www.npmjs.com/package/@material-symbols-svg/astro) · [README](./packages/astro/README.md) |
| `@material-symbols-svg/react-native` | Material Symbols as React Native components | [npm](https://www.npmjs.com/package/@material-symbols-svg/react-native) · [README](./packages/react-native/README.md) |

See each package README for usage, or [compare initial load and hot update times](#development-performance) across frameworks.

## Figma

Material Symbols is also available as a Figma plugin for design workflows.

- [Material Symbols plugin on Figma Community](https://www.figma.com/community/plugin/1088610476491668236/material-symbols)

## Quick Start

### React

```bash
npm install @material-symbols-svg/react
```

```tsx
import { Home, Search, Settings } from '@material-symbols-svg/react';

export function App() {
  return (
    <div>
      <Home />
      <Search size={20} color="#2563eb" />
      <Settings />
    </div>
  );
}
```

### Solid 2

```bash
npm install @material-symbols-svg/solid
```

```tsx
import { Home } from '@material-symbols-svg/solid';
import { Search } from '@material-symbols-svg/solid/rounded/w300';

export function App() {
  return <nav><Home title="Home" /><Search size={20} title="Search" /></nav>;
}
```

## Usage

### Basic Import

```tsx
import { Home, Menu, Settings } from '@material-symbols-svg/react';
```

### Weight-Specific Imports

```tsx
import { Home, Settings } from '@material-symbols-svg/react/w100';
import { Search } from '@material-symbols-svg/react/w400';
import { Menu } from '@material-symbols-svg/react/w700';
```

### Individual Icon Imports

```tsx
import { HomeW400 } from '@material-symbols-svg/react/icons/home';
import { SettingsW500 } from '@material-symbols-svg/react/icons/settings';

// or via per-icon subpath
import { HomeW400 as HomeIcon } from '@material-symbols-svg/react/home';
```

### Filled Variants

```tsx
import { HomeFill, SettingsFill } from '@material-symbols-svg/react';
import { HomeFillW500 } from '@material-symbols-svg/react/icons/home';
```

### Style Variants

```tsx
import { Home as OutlinedHome } from '@material-symbols-svg/react/outlined/w500';
import { Home as RoundedHome } from '@material-symbols-svg/react/rounded';
import { Home as SharpHome } from '@material-symbols-svg/react/sharp';
```

### Component Props

All icons accept standard SVG props.

```tsx
import { Home } from '@material-symbols-svg/react';

export function Example() {
  return (
    <Home
      size={24}
      color="blue"
      className="icon"
      style={{ margin: '10px' }}
    />
  );
}
```

### Accessibility

- Decorative icons stay `aria-hidden` by default.
- Use `aria-label`, `aria-labelledby`, or an SVG `<title>` when the icon itself conveys meaning.
- If the icon is inside a button or link, put the accessible name on the interactive wrapper.

```tsx
import { Home, Settings } from '@material-symbols-svg/react';

<Home aria-label="Home" />

<Home>
  <title>Home</title>
</Home>

<button type="button" aria-label="Open settings">
  <Settings />
</button>
```

### Removed icons

When Material Symbols removes an icon, its exports remain available for compatibility and render an empty SVG. Editors that support `@deprecated` show the removal version. Choose a replacement from the current catalog.

With `NODE_ENV=development`, the first render logs a warning once per icon name in each loaded package, across styles, weights, and fills. Importing an icon alone does not trigger a warning. Production builds stay silent.

## Bundle Size Optimization

> Note: Each icon module currently contains multiple variants (weights `W100` to `W700`, filled variants, and metadata). Importing from `icons/*` narrows the module scope to a single icon, but final bundle size still depends on your bundler and production settings.

```tsx
// Good: imports only the icons you use from a weight entry point
import { Home, Settings } from '@material-symbols-svg/react/w400';

// Better: often produces smaller bundles
import { HomeW400 } from '@material-symbols-svg/react/icons/home';

// Avoid: imports the full entry point namespace
import * as Icons from '@material-symbols-svg/react/w400';
```

### Development performance

Use individual imports to speed up the first load in development. A named import from the package root or a weight entry can make the dev server process the entire catalog. In a separate [Vite SSR and Metro check](./docs/DEVELOPMENT.md#dev-imports), each of the six packages loaded 3,961 icon modules when importing ten icons from the root. Individual imports loaded just ten.

```ts
import { Home } from '@material-symbols-svg/react/icons/home';
import { Settings } from '@material-symbols-svg/react/icons/settings';
```

#### Local results, 2026-12-12

Each value is the median in **milliseconds** for five fresh apps on an Apple M2 Mac with Node.js 24.13.1 and Chrome 158. Compare rows within each setup. **None** uses no icons. **Root** and **Individual** use the same ten Outlined icons. Each trial changes text twice. The trials with icons then replace one icon and its import.

On the web, initial time starts at navigation and edit time starts at the file write. Both stop when Chrome detects the expected text and SVGs in the DOM. Server startup is excluded. Background activity and frame-based sampling make small differences hard to interpret.

| Vite 8.4.2 | Imports | Initial | First edit | Second edit | Icon swap |
| --- | --- | ---: | ---: | ---: | ---: |
| React 19.3.1 | None | 277 | 98 | 43 | — |
| React 19.3.1 | Root | 1,989 | 44 | 41 | 45 |
| React 19.3.1 | Individual | 230 | 76 | 45 | 212 |
| Vue 3.5.17 | None | 101 | 28 | 60 | — |
| Vue 3.5.17 | Root | 1,198 | 90 | 140 | 127 |
| Vue 3.5.17 | Individual | 121 | 43 | 110 | 270 |
| Solid 2.0.5 | None | 178 | 31 | 25 | — |
| Solid 2.0.5 | Root | 1,471 | 105 | 26 | 26 |
| Solid 2.0.5 | Individual | 185 | 89 | 28 | 176 |
| Svelte 5.55.7 | None | 61 | 28 | 28 | — |
| Svelte 5.55.7 | Root | 1,088 | 38 | 40 | 76 |
| Svelte 5.55.7 | Individual | 92 | 46 | 43 | 350 (reload) |
| Svelte 5.55.7 | Individual + exclude | 95 | 28 | 43 | 43 |

Individual imports sped up the first load. In React, Vue and Solid, swapping in a previously unused icon took longer with individual imports than with root imports.

**Svelte** threw a browser error and reloaded the page in all five individual-import swaps (350 ms median). With [`optimizeDeps.exclude` for the package](./packages/svelte/README.md#tree-shaking-best-practices), all five swaps completed without errors or reloads (43 ms median).

#### Astro page reloads and React Native bundle updates

| Runtime | Imports | Initial | First edit | Second edit | Icon swap |
| --- | --- | ---: | ---: | ---: | ---: |
| Astro 6.1.1 | None | 70 | 265 | 168 | — |
| Astro 6.1.1 | Root | 10,268 | 232 | 239 | 246 |
| Astro 6.1.1 | Individual | 91 | 165 | 172 | 173 |
| Metro 0.81.5 | None | 419 | 93 | 92 | — |
| Metro 0.81.5 | Root | 9,184 | 83 | 91 | 96 |
| Metro 0.81.5 | Individual | 507 | 95 | 93 | 111 |

- **Astro** reloaded the page for all 40 edits. These are full reload times. The [Astro configuration](./packages/astro/README.md#tree-shaking-best-practices) sets `vite.ssr.noExternal` to compile the package's `.astro` component.
- **React Native** measures the initial iOS dev bundle and then the time from each save to receiving the Metro update over WebSocket. `react` and `react-native-svg` are stubbed. Device execution and rendering are outside this measurement.

#### Next.js 16.5.1 Fast Refresh

In the benchmark, only **Root + setting** adds `@material-symbols-svg/react` to `experimental.optimizePackageImports`. All 110 edits preserved component state without a page reload.

| Bundler | Imports | Initial | First edit | Second edit | Icon swap |
| --- | --- | ---: | ---: | ---: | ---: |
| Turbopack | None | 1,543 | 43 | 47 | — |
| Turbopack | Root | 1,556 | 42 | 47 | 67 |
| Turbopack | Root + setting | 1,558 | 44 | 46 | 50 |
| Turbopack | Individual | 1,562 | 43 | 45 | 51 |
| webpack | None | 3,418 | 460 | 147 | — |
| webpack | Root | 9,455 | 1,227 | 514 | 480 |
| webpack | Root + setting | 3,517 | 360 | 145 | 163 |
| webpack | Individual | 3,269 | 558 | 162 | 146 |

With webpack, enabling the setting reduced the first edit from 1,227 to 360 ms and the icon swap from 480 to 163 ms. Turbopack's timing ranges overlapped with the setting on and off.

[Run the framework benchmarks](./docs/DEVELOPMENT.md#hmr) or [compare the Next.js settings](./docs/DEVELOPMENT.md#next-hmr) to see trial ranges and per-edit results on your machine.

For Next.js, list only the entry points you use in `next.config.ts`. The benchmark used the first entry below.

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: [
      '@material-symbols-svg/react',
      '@material-symbols-svg/react/outlined',
      '@material-symbols-svg/react/rounded',
      '@material-symbols-svg/react/sharp',
      '@material-symbols-svg/react/w500',
      '@material-symbols-svg/react/rounded/w500',
      '@material-symbols-svg/react/sharp/w500',
    ],
  },
};

export default nextConfig;
```

See [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md), [docs/RELEASE_MANAGEMENT.md](./docs/RELEASE_MANAGEMENT.md), and [docs/RELEASE_MANAGEMENT_REFERENCE.md](./docs/RELEASE_MANAGEMENT_REFERENCE.md) for repository operations.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push the branch
5. Open a pull request

## License

This project is licensed under the Apache-2.0 License. See [LICENSE](./LICENSE) for details.

## Acknowledgments

- [Google Material Symbols](https://fonts.google.com/icons) for the original icon designs
- [Lucide](https://lucide.dev/) for architecture and README inspiration
