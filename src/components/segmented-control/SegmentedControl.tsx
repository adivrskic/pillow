'use client';
import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { cx, vars, type Size } from '../../lib/utils.ts';

export interface SegmentOption {
  value: string;
  label?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface SegmentedControlProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** What is being chosen. Read out, not shown. */
  label: string;
  /** The choices, as strings or as `{ value, label, icon, disabled }`. */
  options: readonly (string | SegmentOption)[];
  /** The chosen value, when the parent owns it. */
  value?: string;
  /** The value to start with. The first option, unless you say otherwise. */
  defaultValue?: string;
  /**
   * Called with the new value.
   * @control none
   */
  onValueChange?: (value: string) => void;
  /** @default md */
  size?: Size;
  /** Takes the full width of its container. */
  block?: boolean;
  /** The name the value is submitted under. */
  name?: string;
  disabled?: boolean;
}

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(
  { label, options, value, defaultValue, onValueChange, size = 'md', block, name, disabled, className, style, ...rest },
  ref,
) {
  const id = useId();
  const items: SegmentOption[] = options.map((o) => (typeof o === 'string' ? { value: o } : o));
  const [current, setCurrent] = useControllable(value, defaultValue ?? items[0]?.value ?? '', onValueChange);
  const index = items.findIndex((o) => o.value === current);
  return (
    <div
      {...rest}
      ref={ref}
      role="radiogroup"
      aria-label={label}
      className={cx('pw-segments', 'pw-pressed', className)}
      data-size={size}
      data-block={block ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
      style={{ ...vars({ '--n': items.length, '--i': Math.max(0, index) }), ...style }}
    >
      {index >= 0 && <span className="pw-segments-thumb" />}
      {items.map((o) => (
        <label key={o.value} className="pw-segment" data-on={o.value === current ? '' : undefined}>
          <input
            type="radio"
            className="pw-sr"
            name={name ?? id}
            value={o.value}
            checked={o.value === current}
            disabled={disabled || o.disabled}
            onChange={() => setCurrent(o.value)}
          />
          {o.icon && <span className="pw-button-icon">{o.icon}</span>}
          {(o.label ?? (o.icon ? null : o.value)) && <span className="pw-segment-label">{o.label ?? o.value}</span>}
          {o.icon && o.label === undefined && <span className="pw-sr">{o.value}</span>}
        </label>
      ))}
    </div>
  );
});
