import { dynamic } from '@solidjs/web';
import { children, createComponent, merge, omit } from 'solid-js';
import type { IconProps, MaterialSymbolsComponent } from './types';

export type { IconProps, MaterialSymbolsComponent };

const svgNamespace = 'http://www.w3.org/2000/svg';
const Svg = dynamic(() => 'svg');
const Path = dynamic(() => 'path');
const Title = dynamic(() => 'title');

function iconStyle({ color, style }: IconProps): IconProps['style'] {
  if (color == null) return style;
  if (typeof style === 'string') return `${style};color:${color}`;
  return { ...style, color };
}

export default function createMaterialIcon(iconName: string, pathData: string): MaterialSymbolsComponent {
  return (props) => {
    const rest = omit(props, 'size', 'color', 'class', 'style', 'title', 'children', 'fill');
    const content = children(() => props.children);

    return createComponent(Svg, merge({
      xmlns: svgNamespace,
      viewBox: '0 -960 960 960',
      get width() { return props.size ?? 24; },
      get height() { return props.size ?? 24; },
      get fill() { return props.fill ?? 'none'; },
      get class() { return ['material-symbols', `material-symbols_${iconName}`, props.class]; },
      get style() { return iconStyle(props); },
      get 'aria-hidden'() {
        const labeled = Object.keys(rest).some(key => key === 'role' || key.startsWith('aria-'));
        return labeled || props.title || content.toArray().length ? undefined : 'true';
      },
      get children() {
        const title = props.title;
        return [
          title && createComponent(Title, { xmlns: svgNamespace, children: title }),
          createComponent(Path, {
            d: pathData,
            get fill() { return props.fill ? undefined : 'currentColor'; },
          }),
          content(),
        ];
      },
    }, rest));
  };
}

export const warnedRemovedIcons = /*#__PURE__*/ new Set<string>();

export function withRemovalWarning(
  Icon: MaterialSymbolsComponent,
  warn: () => void,
): MaterialSymbolsComponent {
  return (props) => {
    warn();
    return createComponent(Icon, props);
  };
}
