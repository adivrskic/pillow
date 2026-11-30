'use client';
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { cx, type Size } from '../../lib/utils.ts';

export interface SwitchProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'checked' | 'defaultChecked' | 'children'> {
  /** What turning it on does. */
  label?: ReactNode;
  /** A line of help under the label. */
  description?: ReactNode;
  /** Whether it's on, when the parent owns it. */
  checked?: boolean;
  /** Whether it starts on. */
  defaultChecked?: boolean;
  /**
   * Called with the new state.
   * @control none
   */
  onCheckedChange?: (checked: boolean) => void;
  /** @default md */
  size?: Size;
  /**
   * Which side of the switch the label is on.
   * @default end
   */
  labelSide?: 'start' | 'end';
  disabled?: boolean;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, description, checked, defaultChecked = false, onCheckedChange, onChange, size = 'md', labelSide = 'end', className, style, disabled, ...rest },
  ref,
) {
  const hintId = useId();
  const [on, setOn] = useControllable(checked, defaultChecked, onCheckedChange);
  return (
    <label
      className={cx('pw-switch', className)}
      style={style}
      data-size={size}
      data-label={labelSide}
      data-disabled={disabled ? '' : undefined}
    >
      <span className="pw-switch-track">
        <input
          {...rest}
          ref={ref}
          type="checkbox"
          role="switch"
          className="pw-switch-input"
          checked={on}
          disabled={disabled}
          aria-describedby={cx(rest['aria-describedby'], description ? hintId : undefined) || undefined}
          onChange={(event) => {
            onChange?.(event);
            setOn(event.target.checked);
          }}
        />
        <span className="pw-switch-thumb" />
      </span>
      {(label || description) && (
        <span className="pw-check-text">
          {label}
          {description && (
            <span id={hintId} className="pw-field-hint">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
