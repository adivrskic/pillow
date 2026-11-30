'use client';
import { forwardRef, useEffect, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field, describedBy, type FieldOptions } from '../../lib/Field.tsx';
import { useControllable } from '../../lib/hooks.ts';
import { Icon } from '../../lib/icons.tsx';
import { clamp, snap, type Size } from '../../lib/utils.ts';

export interface NumberFieldProps
  extends FieldOptions,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'min' | 'max' | 'step' | 'children'> {
  /** The visible name of the field. */
  label?: ReactNode;
  /** A line of help under the field. */
  hint?: ReactNode;
  /** What went wrong. Marks the field invalid and takes the place of the hint. */
  error?: ReactNode;
  /** The number, when the parent owns it. */
  value?: number;
  /**
   * The number to start with.
   * @default 0
   */
  defaultValue?: number;
  /**
   * Called with the new number, already inside the limits.
   * @control none
   */
  onValueChange?: (value: number) => void;
  /** The lowest number allowed. */
  min?: number;
  /** The highest number allowed. */
  max?: number;
  /** @default 1 */
  step?: number;
  /** Shown after the number. */
  unit?: string;
  /** @default md */
  size?: Size;
  /** Takes the full width of its container. */
  block?: boolean;
  disabled?: boolean;
}

export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  {
    label,
    hint,
    error,
    block,
    value,
    defaultValue = 0,
    onValueChange,
    min = -Infinity,
    max = Infinity,
    step = 1,
    unit,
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
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  // What's being typed may not be a number yet, so it's kept apart until the field is left.
  const [draft, setDraft] = useState(String(current));
  useEffect(() => setDraft(String(current)), [current]);
  const commit = (next: number) => {
    const settled = clamp(snap(next, step, Number.isFinite(min) ? min : 0), min, max);
    setDraft(String(settled));
    if (settled !== current) setCurrent(settled);
  };
  const settle = () => {
    const typed = Number(draft.replace(',', '.'));
    commit(draft.trim() === '' || Number.isNaN(typed) ? current : typed);
  };
  return (
    <Field {...{ id, label, hint, error, block, disabled, className }}>
      <div className="pw-field-box pw-number" data-size={size} style={style}>
        <button
          type="button"
          className="pw-number-step"
          aria-label="Decrease"
          disabled={disabled || current <= min}
          onClick={() => commit(current - step)}
        >
          <Icon name="minus" />
        </button>
        <input
          {...rest}
          ref={ref}
          id={id}
          type="text"
          inputMode={Number.isInteger(step) && min >= 0 ? 'numeric' : 'decimal'}
          role="spinbutton"
          className="pw-field-input"
          autoComplete="off"
          disabled={disabled}
          value={draft}
          aria-valuenow={current}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          aria-valuetext={unit ? `${current} ${unit}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint, error }, rest['aria-describedby'])}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={settle}
          onKeyDown={(event) => {
            rest.onKeyDown?.(event);
            const move = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[event.key];
            if (move) {
              event.preventDefault();
              commit(current + move);
            } else if (event.key === 'Enter') settle();
            else if (event.key === 'Home' && Number.isFinite(min)) commit(min);
            else if (event.key === 'End' && Number.isFinite(max)) commit(max);
          }}
        />
        {unit && <span className="pw-field-slot">{unit}</span>}
        <button
          type="button"
          className="pw-number-step"
          aria-label="Increase"
          disabled={disabled || current >= max}
          onClick={() => commit(current + step)}
        >
          <Icon name="plus" />
        </button>
      </div>
    </Field>
  );
});
