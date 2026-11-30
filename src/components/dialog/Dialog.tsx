'use client';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { cx } from '../../lib/utils.ts';

export interface DialogProps {
  /** Whether the dialog is showing. */
  open: boolean;
  /**
   * Called when it should close: Escape, the close button or a click outside.
   * @control none
   */
  onClose: () => void;
  /** The title of the dialog. */
  heading: ReactNode;
  /** A sentence under the title. */
  description?: ReactNode;
  /** The body. */
  children?: ReactNode;
  /** Buttons at the bottom. */
  actions?: ReactNode;
  /** @default md */
  size?: 'sm' | 'md' | 'lg';
  /** Ignores clicks outside, for when closing would lose something. */
  persistent?: boolean;
  /**
   * What the close button is called.
   * @default Close
   */
  closeLabel?: string;
  className?: string;
}

export function Dialog({
  open,
  onClose,
  heading,
  description,
  children,
  actions,
  size = 'md',
  persistent,
  closeLabel = 'Close',
  className,
}: DialogProps) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal?.();
    if (!open && el.open) el.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className={cx('pw-dialog', 'pw-raised', className)}
      data-size={size}
      aria-labelledby={id}
      aria-describedby={description ? `${id}-text` : undefined}
      onCancel={(event) => {
        // The parent decides, so the browser doesn't close it first.
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (!persistent && event.target === ref.current) onClose();
      }}
    >
      {open && (
        <div className="pw-dialog-body">
          <div className="pw-dialog-head">
            <h2 id={id} className="pw-dialog-heading">
              {heading}
            </h2>
            <button type="button" className="pw-field-action" aria-label={closeLabel} onClick={onClose}>
              <Icon name="close" />
            </button>
          </div>
          {description && (
            <p id={`${id}-text`} className="pw-card-text">
              {description}
            </p>
          )}
          {children}
          {actions && <div className="pw-dialog-actions">{actions}</div>}
        </div>
      )}
    </dialog>
  );
}
