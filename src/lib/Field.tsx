import type { ReactNode } from 'react';
import { cx } from './utils.ts';

export interface FieldOptions {
  /** The visible name of the field. */
  label?: ReactNode;
  /** A line of help under the field. */
  hint?: ReactNode;
  /** What went wrong. Marks the field invalid and takes the place of the hint. */
  error?: ReactNode;
  /** Takes the full width of its container. */
  block?: boolean;
}

interface FieldProps extends FieldOptions {
  id: string;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}

/** The label, hint and error around a form control. Not exported. */
export function Field({ id, label, hint, error, block, disabled, className, children }: FieldProps) {
  return (
    <div
      className={cx('pw-field', className)}
      data-block={block ? '' : undefined}
      data-invalid={error ? '' : undefined}
      data-disabled={disabled ? '' : undefined}
    >
      {label && (
        <label className="pw-field-label" htmlFor={id}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="pw-field-hint" data-tone="danger" id={`${id}-hint`} role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="pw-field-hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export const describedBy = (id: string, { hint, error }: FieldOptions, own?: string) =>
  cx(own, hint || error ? `${id}-hint` : undefined) || undefined;
