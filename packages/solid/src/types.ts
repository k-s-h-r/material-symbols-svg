import type { ComponentProps } from '@solidjs/web';
import type { Component } from 'solid-js';

export interface IconProps extends ComponentProps<'svg'> {
  /** Width and height of the icon. Defaults to 24. */
  size?: number | string;
  color?: string;
  /** Accessible text rendered inside an SVG title element. */
  title?: string;
}

export type MaterialSymbolsComponent = Component<IconProps>;
