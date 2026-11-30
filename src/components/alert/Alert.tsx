import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { cx } from '../../lib/utils.ts';

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /**
   * What kind of message it is.
   * @default info
   */
  tone?: 'info' | 'success' | 'warning' | 'danger';
  /** What happened, in a few words. */
  heading?: ReactNode;
  /** What it means and what to do next. */
  children?: ReactNode;
  /** @default raised */
  variant?: 'raised' | 'pressed';
  /** Buttons under the message. */
  actions?: ReactNode;
  /**
   * Adds a close button.
   * @control none
   */
  onClose?: () => void;
  /**
   * What the close button is called.
   * @default Dismiss
   */
  closeLabel?: string;
  /** Interrupts screen readers at once. Keep it for things that can't wait. */
  urgent?: boolean;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  { tone = 'info', heading, children, variant = 'raised', actions, onClose, closeLabel = 'Dismiss', urgent, className, ...rest },
  ref,
) {
  return (
    <div {...rest} ref={ref} role={urgent ? 'alert' : 'status'} className={cx('pw-alert', className)} data-tone={tone} data-variant={variant}>
      <span className="pw-alert-icon">
        <Icon name={tone} />
        <span className="pw-sr">{{ info: 'Information', success: 'Success', warning: 'Warning', danger: 'Error' }[tone]}</span>
      </span>
      <div className="pw-alert-body">
        {heading && <p className="pw-alert-heading">{heading}</p>}
        {children && <div className="pw-card-text">{children}</div>}
        {actions && <div className="pw-card-actions">{actions}</div>}
      </div>
      {onClose && (
        <button type="button" className="pw-field-action" aria-label={closeLabel} onClick={onClose}>
          <Icon name="close" />
        </button>
      )}
    </div>
  );
});
