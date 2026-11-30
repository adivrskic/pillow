import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { Icon } from '../../lib/icons.tsx';
import { cx } from '../../lib/utils.ts';

export interface ChipProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** The text of the chip. */
  children?: ReactNode;
  /** An icon or a small Avatar before the text. */
  icon?: ReactNode;
  /** Makes the chip a toggle and says whether it's on. */
  selected?: boolean;
  /**
   * Makes the chip a button.
   * @control none
   */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /**
   * Adds a remove button. Don't combine it with `onClick`.
   * @control none
   */
  onRemove?: () => void;
  /**
   * What the remove button is called.
   * @default Remove
   */
  removeLabel?: string;
  disabled?: boolean;
}

export const Chip = forwardRef<HTMLElement, ChipProps>(function Chip(
  { icon, selected, onClick, onRemove, removeLabel = 'Remove', disabled, className, children, ...rest },
  ref,
) {
  const body = (
    <>
      {icon && <span className="pw-button-icon">{icon}</span>}
      <span>{children}</span>
    </>
  );
  if (onRemove || (selected === undefined && !onClick)) {
    return (
      <span {...rest} ref={ref} className={cx('pw-chip', className)} data-disabled={disabled ? '' : undefined}>
        {body}
        {onRemove && (
          <button
            type="button"
            className="pw-field-action"
            aria-label={typeof children === 'string' ? `${removeLabel} ${children}` : removeLabel}
            disabled={disabled}
            onClick={onRemove}
          >
            <Icon name="close" />
          </button>
        )}
      </span>
    );
  }
  return (
    <button
      {...rest}
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      className={cx('pw-chip', className)}
      data-button=""
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      {body}
    </button>
  );
});
