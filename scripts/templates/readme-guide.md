## Import guide

Start with the package root for Outlined icons at weight 400. Add `/rounded` or `/sharp` to change the style. You can also spell out the default with `/outlined`.

Choose weights from **100 to 700** in steps of 100. There are two ways to select a weight.

- **One weight for several icons** — put the weight in the import path, as in `/w500`. The component name stays `HomeFill`.
- **Several weights of one icon** — import from `/icons/home` and put the weight in the name, as in `HomeFillW500`.

| Import | Style | Weight |
| --- | --- | ---: |
| `import { Home } from '{{package}}'` | Outlined | 400 |
| `import { HomeFill } from '{{package}}/w500'` | Outlined | 500 |
| `import { Home } from '{{package}}/rounded'` | Rounded | 400 |
| `import { HomeFill } from '{{package}}/sharp/w700'` | Sharp | 700 |
| `import { HomeW200 } from '{{package}}/icons/home'` | Outlined | 200 |
| `import { HomeFillW500 } from '{{package}}/rounded/icons/home'` | Rounded | 500 |

Individual modules use kebab-case filenames. For example, `arrow_forward` becomes `ArrowForward` in code and `arrow-forward` in the path.

```ts
import { ArrowForward } from '{{package}}/icons/arrow-forward';
import { Home, HomeFillW700 } from '{{package}}/icons/home';
```

Here `Home` is an alias for `HomeW400`. The same rule applies to `HomeFill` and `HomeFillW400`.

## Component props

| Prop | Type | Default | What it controls |
| --- | --- | --- | --- |
| `size` | `number` or `string` | `24` | Sets both width and height. |
| `color` | `string` | {{colorDefault}} | Sets the color used by `currentColor`. |
| `fill` | {{fillType}} | `currentColor` on the path | Overrides the SVG paint. |
{{extraProps}}

**Shape and color are separate.** Use `HomeFill` for the filled shape. Use `color` to tint either shape. Setting `fill="none"` can make the path invisible.

{{attributes}} The package exports `IconProps` and `MaterialSymbolsComponent` for TypeScript.

## IDE preview

Hover over `HomeFillW700` in a TypeScript file in VS Code to see the actual icon at weight 700. The SVG preview is embedded in the type declarations and works offline.

<img src="https://raw.githubusercontent.com/k-s-h-r/material-symbols-svg/main/docs/images/vscode-icon-preview.png" width="562" alt="VS Code hover showing the filled Home icon at weight 700 in the Outlined style" />

## Performance

### Tree-shaking best practices

Use named imports. In a production build, a bundler that supports tree shaking can drop unused icons, weights, and fills. In an [esbuild test](https://github.com/k-s-h-r/material-symbols-svg/blob/main/scripts/tree-shaking.test.ts), importing `Home` and `SearchFillW700` retained just those two SVG paths.

### Development and hot reload

A root or weight import can make the dev server process the entire catalog. If startup is slow, try individual imports like `{{package}}/icons/home`. The impact on hot updates depends on the bundler and the edit.

[Compare startup and update times](https://github.com/k-s-h-r/material-symbols-svg#development-performance)
