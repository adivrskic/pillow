'use client';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { cx, vars } from '../../lib/utils.ts';

export interface SliderProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'children'> {
  /** What the slider sets. Use aria-label when there's no room to show it. */
  label?: ReactNode;
  /** The value, when the parent owns it. */
  value?: number;
  /**
   * The value to start with.
   * @default 50
   */
  defaultValue?: number;
  /**
   * Called while the thumb moves.
   * @control none
   */
  onValueChange?: (value: number) => void;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  /** Shows the value beside the label. */
  showValue?: boolean;
  /**
   * How the value is written, on screen and to screen readers.
   * @control none
   */
  format?: (value: number) => string;
  /** Lights the filled part of the track. */
  glow?: boolean;
  /** Takes the full width of its container. */
  block?: boolean;
  disabled?: boolean;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    value,
    defaultValue = 50,
    onValueChange,
    onChange,
    min = 0,
    max = 100,
    step = 1,
    showValue,
    format = String,
    glow,
    block,
    className,
    style,
    id: givenId,
    disabled,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const share = max > min ? Math.max(0, Math.min(1, (current - min) / (max - min))) : 0;
  return (
    <div
      className={cx('pw-slider', className)}
      data-block={block ? '' : undefined}
      data-glow={glow ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      style={{ ...vars({ '--share': share.toFixed(4) }), ...style }}
    >
      {(label || showValue) && (
        <div className="pw-slider-head">
          {label && (
            <label className="pw-field-label" htmlFor={id}>
              {label}
            </label>
          )}
          {showValue && (
            <output className="pw-slider-value" htmlFor={id}>
              {format(current)}
            </output>
          )}
        </div>
      )}
      <div className="pw-slider-track">
        <input
          {...rest}
          ref={ref}
          id={id}
          type="range"
          className="pw-slider-input"
          min={min}
          max={max}
          step={step}
          value={current}
          disabled={disabled}
          aria-valuetext={format === String ? undefined : format(current)}
          onChange={(event) => {
            onChange?.(event);
            setCurrent(event.target.valueAsNumber);
          }}
        />
      </div>
    </div>
  );
});
