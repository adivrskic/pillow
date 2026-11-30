'use client';
import { forwardRef, useId, useRef, type ChangeEvent, type InputHTMLAttributes, type ReactNode, type Ref } from 'react';
import { Field, describedBy, type FieldOptions } from '../../lib/Field.tsx';
import { useControllable } from '../../lib/hooks.ts';
import { Icon } from '../../lib/icons.tsx';
import { mergeRefs, type Size } from '../../lib/utils.ts';

export interface TextFieldProps
  extends FieldOptions,
    Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'value' | 'defaultValue' | 'children'> {
  /** The visible name of the field. */
  label?: ReactNode;
  /** A line of help under the field. */
  hint?: ReactNode;
  /** What went wrong. Marks the field invalid and takes the place of the hint. */
  error?: ReactNode;
  /** The text, when the parent owns it. */
  value?: string;
  /** The text to start with. */
  defaultValue?: string;
  /**
   * Called with the new text.
   * @control none
   */
  onValueChange?: (value: string) => void;
  /** Shown while the field is empty. */
  placeholder?: string;
  /** @default md */
  size?: Size;
  /** Something before the text, such as an icon. */
  start?: ReactNode;
  /** Something after the text, such as a unit. */
  end?: ReactNode;
  /** Offers a button that empties the field. */
  clearable?: boolean;
  /** Becomes a text area. */
  multiline?: boolean;
  /**
   * Lines of the text area.
   * @default 4
   * @min 2
   * @max 12
   */
  rows?: number;
  /** Takes the full width of its container. */
  block?: boolean;
  disabled?: boolean;
  /** Receives the input or text area element. */
  inputRef?: Ref<HTMLInputElement | HTMLTextAreaElement>;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    label,
    hint,
    error,
    block,
    value,
    defaultValue = '',
    onValueChange,
    onChange,
    size = 'md',
    start,
    end,
    clearable,
    multiline,
    rows = 4,
    className,
    style,
    id: givenId,
    inputRef,
    disabled,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const id = givenId ?? autoId;
  const own = useRef<HTMLInputElement | null>(null);
  const [text, setText] = useControllable(value, defaultValue, onValueChange);
  const shared = {
    ...rest,
    id,
    disabled,
    value: text,
    className: 'pw-field-input',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy(id, { hint, error }, rest['aria-describedby']),
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      setText(event.target.value);
    },
    ref: mergeRefs(ref, inputRef as Ref<HTMLInputElement>, own),
  };
  return (
    <Field {...{ id, label, hint, error, block, disabled, className }}>
      <div className="pw-field-box pw-pressed" data-size={size} style={style}>
        {start && <span className="pw-field-slot">{start}</span>}
        {multiline ? <textarea {...(shared as object)} rows={rows} /> : <input type="text" {...shared} />}
        {clearable && text && !disabled && (
          <button
            type="button"
            className="pw-field-action"
            aria-label="Clear"
            onClick={() => {
              setText('');
              own.current?.focus();
            }}
          >
            <Icon name="close" />
          </button>
        )}
        {end && <span className="pw-field-slot">{end}</span>}
      </div>
    </Field>
  );
});
