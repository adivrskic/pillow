'use client';
import { forwardRef, useId, useRef, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { clamp, cx, mergeRefs, snap, vars } from '../../lib/utils.ts';

export interface DialProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue' | 'children'> {
  /** What the dial sets. Always read out, and shown under the dial unless `hideLabel` is set. */
  label: string;
  /** Keeps the label for screen readers only. */
  hideLabel?: boolean;
  /** The value, when the parent owns it. */
  value?: number;
  /**
   * The value to start with.
   * @default 50
   */
  defaultValue?: number;
  /**
   * Called while the dial turns.
   * @control none
   */
  onValueChange?: (value: number) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /**
   * Diameter in pixels.
   * @default 132
   * @min 64
   * @max 280
   */
  size?: number;
  /** Turns all the way round, for angles and hours. */
  endless?: boolean;
  /**
   * What's written in the middle. The value, unless you say otherwise.
   * @control none
   */
  format?: (value: number) => ReactNode;
  disabled?: boolean;
}

const SWEEP = 270;

export const Dial = forwardRef<HTMLDivElement, DialProps>(function Dial(
  {
    label,
    hideLabel,
    value,
    defaultValue = 50,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
    size = 132,
    endless,
    format = String,
    disabled,
    className,
    style,
    ...rest
  },
  ref,
) {
  const id = useId();
  const knob = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const span = max - min || 1;
  const share = clamp((current - min) / span, 0, 1);
  const sweep = endless ? 360 : SWEEP;
  // Endless dials have zero at the top when they can, so an angle points where it says.
  const top = endless && min <= 0 && max >= 0 ? 0 : min;
  const angle = endless ? ((current - top) / span) * 360 : share * sweep - SWEEP / 2;

  const wrap = (next: number) => {
    if (!endless) return clamp(next, min, max);
    return ((((next - min) % span) + span) % span) + min;
  };
  const set = (next: number) => {
    const snapped = snap(wrap(next), step, min);
    const settled = endless && snapped >= max ? min : clamp(snapped, min, max);
    if (settled !== current) setCurrent(settled);
  };
  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    if (Math.hypot(x, y) < 6) return;
    let degrees = (Math.atan2(x, -y) * 180) / Math.PI;
    if (endless) {
      degrees = (degrees + 360) % 360;
      set(top + (degrees / 360) * span);
    } else {
      // Past either end, the dial stays at the end it's closest to.
      degrees = clamp(degrees, -SWEEP / 2, SWEEP / 2);
      const next = min + ((degrees + SWEEP / 2) / SWEEP) * span;
      if (Math.abs(next - current) < span * 0.6 || !event.currentTarget.hasPointerCapture(event.pointerId)) set(next);
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    const big = Math.max(step, span / 10);
    const moves: Record<string, number> = {
      ArrowUp: current + step,
      ArrowRight: current + step,
      ArrowDown: current - step,
      ArrowLeft: current - step,
      PageUp: current + big,
      PageDown: current - big,
      Home: min,
      End: endless ? max - step : max,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    set(next);
  };
  const shown = format(current);
  return (
    <div className={cx('pw-dial', className)} style={{ ...vars({ '--size': `${size}px` }), ...style }} data-disabled={disabled ? '' : undefined}>
      <div
        {...rest}
        ref={mergeRefs(ref, knob)}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        className="pw-dial-knob"
        data-endless={endless ? '' : undefined}
        aria-labelledby={id}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={typeof shown === 'string' ? shown : undefined}
        aria-disabled={disabled || undefined}
        style={vars({ '--angle': `${angle}deg`, '--arc': `${share * sweep}deg` })}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (disabled || event.button !== 0) return;
          follow(event);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!disabled && event.currentTarget.hasPointerCapture(event.pointerId)) follow(event);
        }}
      >
        <span className="pw-dial-ring" />
        <span className="pw-dial-cap" />
        <span className="pw-dial-mark" />
        <span className="pw-dial-value" aria-hidden="true">
          {shown}
        </span>
      </div>
      <span id={id} className={hideLabel ? 'pw-sr' : 'pw-dial-label'}>
        {label}
      </span>
    </div>
  );
});
