'use client';
import { forwardRef, useEffect, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { Field, describedBy, type FieldOptions } from '../../lib/Field.tsx';
import { useControllable } from '../../lib/hooks.ts';
import { parseHex, toHex } from '../../theme/index.ts';
import type { Size } from '../../lib/utils.ts';

export interface ColorFieldProps
  extends FieldOptions,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'value' | 'defaultValue' | 'children'> {
  /** The visible name of the field. */
  label?: ReactNode;
  /** A line of help under the field. */
  hint?: ReactNode;
  /** What went wrong. Marks the field invalid and takes the place of the hint. */
  error?: ReactNode;
  /** The color as hex, when the parent owns it. */
  value?: string;
  /**
   * The color to start with.
   * @default #6a41d8
   * @control color
   */
  defaultValue?: string;
  /**
   * Called with a full hex value, and only when what was typed is a color.
   * @control none
   */
  onValueChange?: (value: string) => void;
  /** @default md */
  size?: Size;
  /** Takes the full width of its container. */
  block?: boolean;
  disabled?: boolean;
}

export const ColorField = forwardRef<HTMLInputElement, ColorFieldProps>(function ColorField(
  { label, hint, error, block, value, defaultValue = '#6a41d8', onValueChange, size = 'md', className, style, id: givenId, disabled, ...rest },
  ref,
) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState(current);
  useEffect(() => setDraft(current), [current]);
  const name = typeof label === 'string' ? label : (rest['aria-label'] ?? 'Color');
  return (
    <Field {...{ id, label, hint, error, block, disabled, className }}>
      <div className="pw-field-box pw-color" data-size={size} style={style}>
        <input
          type="color"
          className="pw-color-swatch"
          aria-label={`${name}, color picker`}
          value={current}
          disabled={disabled}
          onChange={(event) => setCurrent(event.target.value)}
        />
        <input
          {...rest}
          ref={ref}
          id={id}
          type="text"
          className="pw-field-input"
          spellCheck={false}
          autoComplete="off"
          disabled={disabled}
          value={draft}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, { hint, error }, rest['aria-describedby'])}
          onChange={(event) => {
            setDraft(event.target.value);
            const rgb = parseHex(event.target.value);
            if (rgb && event.target.value.replace('#', '').length === 6) setCurrent(toHex(rgb));
          }}
          onBlur={() => {
            const rgb = parseHex(draft);
            if (rgb && toHex(rgb) !== current) setCurrent(toHex(rgb));
            setDraft(rgb ? toHex(rgb) : current);
          }}
        />
      </div>
    </Field>
  );
});
