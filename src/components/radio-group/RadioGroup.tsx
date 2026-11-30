'use client';
import { forwardRef, useId, type HTMLAttributes, type ReactNode } from 'react';
import { useControllable } from '../../lib/hooks.ts';
import { cx } from '../../lib/utils.ts';

export interface RadioOption {
  value: string;
  label?: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<HTMLAttributes<HTMLFieldSetElement>, 'onChange' | 'defaultValue'> {
  /** The question the options answer. */
  label?: ReactNode;
  /** The choices, as strings or as `{ value, label, description, disabled }`. */
  options: readonly (string | RadioOption)[];
  /** The chosen value, when the parent owns it. */
  value?: string;
  /** The value to start with. */
  defaultValue?: string;
  /**
   * Called with the new value.
   * @control none
   */
  onValueChange?: (value: string) => void;
  /** @default vertical */
  orientation?: 'vertical' | 'horizontal';
  /** The name the value is submitted under. */
  name?: string;
  disabled?: boolean;
}

export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  { label, options, value, defaultValue = '', onValueChange, orientation = 'vertical', name, disabled, className, ...rest },
  ref,
) {
  const id = useId();
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  return (
    <fieldset {...rest} ref={ref} disabled={disabled} className={cx('pw-radio', className)} data-orientation={orientation}>
      {label && <legend className="pw-field-label">{label}</legend>}
      {options.map((option) => {
        const o: RadioOption = typeof option === 'string' ? { value: option } : option;
        const hint = `${id}-${o.value}`;
        return (
          <label key={o.value} className="pw-check" data-disabled={disabled || o.disabled ? '' : undefined}>
            <span className="pw-check-box">
              <input
                type="radio"
                className="pw-check-input"
                name={name ?? id}
                value={o.value}
                checked={current === o.value}
                disabled={o.disabled}
                aria-describedby={o.description ? hint : undefined}
                onChange={() => setCurrent(o.value)}
              />
              <span className="pw-radio-dot" />
            </span>
            <span className="pw-check-text">
              {o.label ?? o.value}
              {o.description && (
                <span id={hint} className="pw-field-hint">
                  {o.description}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
});
