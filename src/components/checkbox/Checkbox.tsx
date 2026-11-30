'use client';
import { forwardRef, useEffect, useId, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { Icon } from '../../lib/icons.tsx';
import { cx, mergeRefs } from '../../lib/utils.ts';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'checked' | 'defaultChecked' | 'children'> {
  /** What checking it means. */
  label?: ReactNode;
  /** A line of help under the label. */
  description?: ReactNode;
  /** Whether it's checked, when the parent owns it. */
  checked?: boolean;
  /** Whether it starts checked. */
  defaultChecked?: boolean;
  /**
   * Called with the new state.
   * @control none
   */
  onCheckedChange?: (checked: boolean) => void;
  /** Some, but not all, of what it stands for is checked. */
  indeterminate?: boolean;
  disabled?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, checked, defaultChecked = false, onCheckedChange, onChange, indeterminate = false, className, style, disabled, ...rest },
  ref,
) {
  const own = useRef<HTMLInputElement>(null);
  const hintId = useId();
  const [on, setOn] = useControllable(checked, defaultChecked, onCheckedChange);
  useEffect(() => {
    if (own.current) own.current.indeterminate = indeterminate;
  }, [indeterminate, on]);
  return (
    <label className={cx('pw-check', className)} style={style} data-disabled={disabled ? '' : undefined}>
      <span className="pw-check-box">
        <input
          {...rest}
          ref={mergeRefs(ref, own)}
          type="checkbox"
          className="pw-check-input"
          checked={on}
          disabled={disabled}
          aria-describedby={cx(rest['aria-describedby'], description ? hintId : undefined) || undefined}
          onChange={(event) => {
            onChange?.(event);
            setOn(event.target.checked);
          }}
        />
        <Icon name={indeterminate ? 'minus' : 'check'} />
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
