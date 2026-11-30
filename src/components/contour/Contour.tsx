'use client';
import { forwardRef, useMemo, type HTMLAttributes } from 'react';
import { createContour, type ContourField, type ContourPattern, type ContourPoint } from '../../contour/index.ts';
import { cx, vars } from '../../lib/utils.ts';

export interface ContourProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Which preset to draw. Ignored when `field` or `outline` is given.
   * @default islands
   */
  pattern?: ContourPattern;
  /**
   * The same seed always draws the same contour, on the server and in the browser.
   * @default pillow
   */
  seed?: string | number;
  /**
   * How many sheets are stacked.
   * @default 5
   * @min 1
   * @max 12
   */
  levels?: number;
  /**
   * Zoom. Larger numbers draw larger shapes.
   * @default 1
   * @min 0.4
   * @max 3
   * @step 0.05
   */
  scale?: number;
  /**
   * How rough the edges are.
   * @default 0.35
   * @min 0
   * @max 1
   * @step 0.05
   */
  detail?: number;
  /**
   * Turns the pattern, in degrees.
   * @default 0
   * @min -180
   * @max 180
   */
  rotate?: number;
  /**
   * Raised sheets rise toward you. Carved ones are cut down into the surface.
   * @default carved
   */
  mode?: 'raised' | 'carved';
  /**
   * How far the shadows reach.
   * @default 1
   * @min 0
   * @max 3
   * @step 0.05
   */
  depth?: number;
  /**
   * How blurred the shadows are. Low is cut paper, high is rolling hills.
   * @default 1
   * @min 0.2
   * @max 4
   * @step 0.1
   */
  soft?: number;
  /**
   * How much lighter each sheet is than the one below it.
   * @default 0.5
   * @min 0
   * @max 2
   * @step 0.05
   */
  tint?: number;
  /** Your own height function. `x` and `y` run from -1 to 1 along the shorter side.
   * @control none
   */
  field?: ContourField;
  /** A closed outline to nest contours inside, as points from 0 to 1.
   * @control none
   */
  outline?: readonly ContourPoint[];
  /**
   * The drawing's own width. Its shape is `width` by `height`, and it covers its box like a photo.
   * @default 1200
   * @control none
   */
  width?: number;
  /**
   * The drawing's own height.
   * @default 800
   * @control none
   */
  height?: number;
}

export const Contour = forwardRef<HTMLDivElement, ContourProps>(function Contour(
  {
    pattern = 'islands',
    seed = 'pillow',
    levels = 5,
    scale = 1,
    detail = 0.35,
    rotate = 0,
    mode = 'carved',
    depth = 1,
    soft = 1,
    tint = 0.5,
    field,
    outline,
    width = 1200,
    height = 800,
    className,
    style,
    children,
    ...rest
  },
  ref,
) {
  const { layers } = useMemo(
    () => createContour({ pattern, seed, levels, scale, detail, rotate, mode, field, outline, width, height }),
    [pattern, seed, levels, scale, detail, rotate, mode, field, outline, width, height],
  );
  return (
    <div
      {...rest}
      ref={ref}
      className={cx('pw-contour', className)}
      data-mode={mode}
      style={{
        ...vars({ '--depth': depth, '--softness': soft, '--tint': tint, '--ratio': `${width} / ${height}` }),
        ...style,
      }}
    >
      <div className="pw-contour-art" aria-hidden="true">
        {layers.map(({ index, d }) => (
          <svg
            key={index}
            viewBox={`0 0 ${width} ${height}`}
            preserveAspectRatio="xMidYMid slice"
            focusable="false"
            style={vars({ '--i': index + 1 - (layers.length + 1) / 2 })}
          >
            <path fillRule="evenodd" d={d} />
          </svg>
        ))}
      </div>
      {children !== undefined && <div className="pw-contour-content">{children}</div>}
    </div>
  );
});
