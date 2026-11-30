'use client';
import { createContext, forwardRef, useContext, useMemo, type HTMLAttributes, type ReactElement } from 'react';
import { schemeFor, themeVars, type Scheme, type ThemeInput } from '../../theme/index.ts';
import { cx, renderAs, vars } from '../../lib/utils.ts';

export interface ThemeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'color'> {
  /**
   * The surface color. Every shadow and highlight is derived from it.
   * @control color
   */
  base?: string;
  /**
   * The color of primary actions and selected states.
   * @control color
   */
  accent?: string;
  /**
   * Where the light comes from, in degrees. 0 is straight above and 90 is the right.
   * @default -45
   * @min -180
   * @max 180
   */
  light?: number;
  /**
   * How far things rise off the surface.
   * @default 1
   * @min 0
   * @max 2
   * @step 0.05
   */
  depth?: number;
  /**
   * How blurred the shadows are.
   * @default 1
   * @min 0.2
   * @max 2
   * @step 0.05
   */
  soft?: number;
  /**
   * How strongly light and shade stand out from the base.
   * @default 1
   * @min 0
   * @max 1.8
   * @step 0.05
   */
  intensity?: number;
  /**
   * The corner radius that the others are scaled from, in pixels.
   * @default 16
   * @min 0
   * @max 40
   */
  radius?: number;
  /** Forces the light or dark scheme. When it's left out, it follows the base color. */
  scheme?: Scheme;
  /** Draws an outline on every surface, for people who can't tell shadows apart. */
  contrast?: 'normal' | 'high';
  /** Renders another element in place of the div. */
  render?: ReactElement;
}

const ThemeContext = createContext<ThemeInput>({});

/** The inputs of the nearest Theme, merged with those around it. */
export const useTheme = (): ThemeInput => useContext(ThemeContext);

export const Theme = forwardRef<HTMLDivElement, ThemeProps>(function Theme(
  { base, accent, light, depth, soft, intensity, radius, scheme, contrast, render, className, style, children, ...rest },
  ref,
) {
  const outer = useContext(ThemeContext);
  const value = useMemo(() => {
    const own = Object.entries({ base, accent, light, depth, soft, intensity, radius }).filter(([, v]) => v !== undefined);
    return { ...outer, ...Object.fromEntries(own) } as ThemeInput;
  }, [outer, base, accent, light, depth, soft, intensity, radius]);
  const derived = scheme ?? schemeFor(base);
  return (
    <ThemeContext.Provider value={value}>
      {renderAs(render, 'div', {
        ...rest,
        ref,
        className: cx('pw-theme', className),
        style: { ...vars(themeVars({ base, accent, light, depth, soft, intensity, radius })), ...style },
        'data-pillow': '',
        'data-pw-scheme': derived,
        'data-pw-contrast': contrast,
        children,
      })}
    </ThemeContext.Provider>
  );
});
