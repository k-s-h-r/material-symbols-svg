# Material Symbols SVG

Use Google Material Symbols as SVG components in React, Vue, Solid, Svelte, Astro, and React Native without loading an icon font.

<!-- generated:catalog -->
**3,949 icons** · Outlined, Rounded, and Sharp · 7 weights · Regular and filled shapes · TypeScript
<!-- /generated:catalog -->

[Browse icons](https://material-symbols-svg.com/) · [Quick start](#quick-start) · [Import guide](#import-guide) · [Development performance](#development-performance) · [Figma plugin](https://www.figma.com/community/plugin/1088610476491668236/material-symbols)

## Quick start

Install the package for your framework. Each guide covers setup, examples, and component props.

| Framework guide | Install with npm | Registry |
| --- | --- | --- |
| [React](./packages/react/README.md) | `npm install @material-symbols-svg/react` | [npm](https://www.npmjs.com/package/@material-symbols-svg/react) |
| [Vue](./packages/vue/README.md) | `npm install @material-symbols-svg/vue` | [npm](https://www.npmjs.com/package/@material-symbols-svg/vue) |
| [Solid](./packages/solid/README.md) | `npm install @material-symbols-svg/solid` | [npm](https://www.npmjs.com/package/@material-symbols-svg/solid) |
| [Svelte](./packages/svelte/README.md) | `npm install @material-symbols-svg/svelte` | [npm](https://www.npmjs.com/package/@material-symbols-svg/svelte) |
| [Astro](./packages/astro/README.md) | `npm install @material-symbols-svg/astro` | [npm](https://www.npmjs.com/package/@material-symbols-svg/astro) |
| [React Native](./packages/react-native/README.md) | `npm install @material-symbols-svg/react-native react-native-svg` | [npm](https://www.npmjs.com/package/@material-symbols-svg/react-native) |

For icon names, search terms, and raw SVG paths, use the [metadata package](./packages/metadata/README.md).

### React example

This link displays a 20-pixel Home icon next to its label.

```tsx
import { Home } from '@material-symbols-svg/react';

export function HomeLink() {
	return (
		<a href="/">
			<Home size={20} aria-hidden="true" /> Home
		</a>
	);
}
```

## Import guide

The package root exports Outlined icons at weight 400. All six frameworks use the same naming rules. For example, `arrow_forward` becomes `ArrowForward` in code and `arrow-forward` in import paths.

In React, choose the Home variant you need by changing the import.

| Icon | Import |
| --- | --- |
| Outlined | `import { Home } from '@material-symbols-svg/react'` |
| Outlined, filled | `import { HomeFill } from '@material-symbols-svg/react'` |
| Rounded | `import { Home } from '@material-symbols-svg/react/rounded'` |
| Sharp, weight 500 | `import { Home } from '@material-symbols-svg/react/sharp/w500'` |
| Rounded, filled, weight 700 | `import { HomeFill } from '@material-symbols-svg/react/rounded/w700'` |

Choose a weight from 100 to 700 in steps of 100. To use several weights of one icon, import from its individual module and put the weight in the name.

```ts
import { Home, HomeW500, HomeFillW700 } from '@material-symbols-svg/react/icons/home';
```

Use `HomeFill` for the filled shape. Set `color` to tint either shape. The `fill` prop controls the SVG paint.

### VS Code preview

Hover over `HomeFillW700` in a TypeScript file to preview the icon. The preview works offline.

<img src="./docs/images/vscode-icon-preview.png" width="562" alt="VS Code showing the filled Home icon at weight 700 on hover" />

## Development performance

If the first page load is slow, try individual imports. A root import can make the dev server process the entire catalog.

```ts
import { Home } from '@material-symbols-svg/react/icons/home';
import { SearchFillW700 } from '@material-symbols-svg/react/icons/search';
```

In production, a bundler with tree shaking can drop unused variants. Our [esbuild test](./scripts/tree-shaking.test.ts) checks that these imports retain only two SVG paths.

In our Vite tests, individual imports reduced initial load times. Swapping in a new icon took longer in React, Vue, and Solid. If Svelte reloads the page on an icon swap, [exclude the package from Vite dependency pre-bundling](./packages/svelte/README.md#vite-configuration).

### Benchmark results

On December 12, 2026, the test catalog contained 3,961 icons. We ran the tests on an Apple M2 Mac with Node.js 24.13.1 and Chrome 158. Each value is the median in milliseconds across five fresh apps. Compare rows within the same setup.

**None** uses no icons. **Root** imports ten Outlined icons from the package root. **Individual** imports the same icons from separate modules. Each trial changes text twice. Trials with icons then replace one icon and its import.

<details>
<summary>Vite, Astro, and Metro results</summary>

On the web, initial load starts at navigation and edit time starts at the file write. Both end when Chrome detects the expected text and SVGs in the DOM. The tests exclude server startup. Background activity and frame-based sampling can obscure small differences.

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

Svelte reported a browser error and reloaded the page on all five individual icon swaps. With `optimizeDeps.exclude`, all five swaps completed without errors or reloads.

| Runtime | Imports | Initial | First edit | Second edit | Icon swap |
| --- | --- | ---: | ---: | ---: | ---: |
| Astro 6.1.1 | None | 70 | 265 | 168 | — |
| Astro 6.1.1 | Root | 10,268 | 232 | 239 | 246 |
| Astro 6.1.1 | Individual | 91 | 165 | 172 | 173 |
| Metro 0.81.5 | None | 419 | 93 | 92 | — |
| Metro 0.81.5 | Root | 9,184 | 83 | 91 | 96 |
| Metro 0.81.5 | Individual | 507 | 95 | 93 | 111 |

Astro reloaded the page for all 40 edits. The [Astro configuration](./packages/astro/README.md#astro-configuration) uses `vite.ssr.noExternal` to compile the package's `.astro` component.

For React Native, we measured the initial iOS development bundle and the time from each save until the Metro update arrived over WebSocket. The test used stubs for `react` and `react-native-svg`. It excluded device execution and rendering.

</details>

### Next.js 16.5.1 Fast Refresh

With webpack, [setting `experimental.optimizePackageImports`](./packages/react/README.md#nextjs) reduced the first edit from 1,227 to 360 ms and the icon swap from 480 to 163 ms. Turbopack's timing ranges overlapped with the setting on and off.

<details>
<summary>Turbopack and webpack results</summary>

Only **Root + setting** adds `@material-symbols-svg/react` to `experimental.optimizePackageImports`. All 110 edits preserved component state without a page reload.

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

</details>

[Check how many modules load](./docs/DEVELOPMENT.md#dev-imports), [run the framework benchmarks](./docs/DEVELOPMENT.md#hmr), or [compare Next.js settings](./docs/DEVELOPMENT.md#next-hmr).

## Contributing

See the [development guide](./docs/DEVELOPMENT.md) for setup, builds, and tests. After a build, run `pnpm run generate:readmes` to refresh the icon count and `pnpm run check:readmes` to verify the examples.

Maintainers can follow the [release guide](./docs/RELEASE_MANAGEMENT.md) and [release reference](./docs/RELEASE_MANAGEMENT_REFERENCE.md).

## License

[Apache-2.0](./LICENSE).

## Acknowledgments

The icons come from [Google Material Symbols](https://fonts.google.com/icons). [Lucide](https://lucide.dev/) inspired the component design and README.
