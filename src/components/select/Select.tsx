'use client';
import { forwardRef, useId, type ReactNode, type SelectHTMLAttributes } from 'react';
import { Field, describedBy, type FieldOptions } from '../../lib/Field.tsx';
import { useControllable } from '../../lib/hooks.ts';
import { Icon } from '../../lib/icons.tsx';
import type { Size } from '../../lib/utils.ts';

export interface SelectOption {
  value: string;
  label?: string;
  disabled?: boolean;
}

export interface SelectProps
  extends FieldOptions,
    Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'value' | 'defaultValue' | 'children'> {
  /** The choices, as strings or as `{ value, label, disabled }`. */
  options: readonly (string | SelectOption)[];
  /** The visible name of the field. */
  label?: ReactNode;
  /** A line of help under the field. */
  hint?: ReactNode;
  /** What went wrong. Marks the field invalid and takes the place of the hint. */
  error?: ReactNode;
  /** The chosen value, when the parent owns it. */
  value?: string;
  /** The value to start with. */
  defaultValue?: string;
  /**
   * Called with the new value.
   * @control none
   */
  onValueChange?: (value: string) => void;
  /** An unselectable first choice, shown until something is chosen. */
  placeholder?: string;
  /** @default md */
  size?: Size;
  /** Takes the full width of its container. */
  block?: boolean;
  disabled?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    options,
    label,
    hint,
    error,
    block,
    value,
    defaultValue,
    onValueChange,
    onChange,
    placeholder,
    size = 'md',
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
  const first = options[0];
  const initial = defaultValue ?? (placeholder !== undefined || !first ? '' : typeof first === 'string' ? first : first.value);
  const [current, setCurrent] = useControllable(value, initial, onValueChange);
  return (
    <Field {...{ id, label, hint, error, block, disabled, className }}>
      <div className="pw-field-box pw-select" data-size={size} style={style}>
        <select
          {...rest}
          ref={ref}
          id={id}
          disabled={disabled}
          className="pw-field-input"
          value={current}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint, error }, rest['aria-describedby'])}
          onChange={(event) => {
            onChange?.(event);
            setCurrent(event.target.value);
          }}
        >
          {placeholder !== undefined && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => {
            const o = typeof option === 'string' ? { value: option } : option;
            return (
              <option key={o.value} value={o.value} disabled={(o as SelectOption).disabled}>
                {(o as SelectOption).label ?? o.value}
              </option>
            );
          })}
        </select>
        <Icon name="down" />
      </div>
    </Field>
  );
});
