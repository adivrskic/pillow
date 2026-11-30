import { forwardRef, type HTMLAttributes, type ReactElement, type ReactNode } from 'react';
import { cx, renderAs, vars } from '../../lib/utils.ts';

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * How the surface meets the light. Raised and pressed are level, convex and concave are curved.
   * @default raised
   */
  variant?: 'raised' | 'pressed' | 'convex' | 'concave' | 'flat';
  /**
   * How far it stands out from the page.
   * @default 2
   */
  elevation?: 1 | 2 | 3;
  /**
   * Inner spacing.
   * @default md
   */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** Corner radius in pixels. Follows the theme when it's left out.
   * @min 0
   * @max 120
   */
  radius?: number;
  /** Renders another element in place of the div, such as a section. */
  render?: ReactElement;
  /** What the surface holds. */
  children?: ReactNode;
}

export const Surface = forwardRef<HTMLDivElement, SurfaceProps>(function Surface(
  { variant = 'raised', elevation = 2, padding = 'md', radius, render, className, style, ...rest },
  ref,
) {
  return renderAs(render, 'div', {
    ...rest,
    ref,
    className: cx('pw-surface', className),
    style: { ...(radius === undefined ? null : vars({ '--pw-surface-radius': `${radius}px` })), ...style },
    'data-variant': variant,
    'data-elevation': elevation,
    'data-padding': padding,
  });
});
