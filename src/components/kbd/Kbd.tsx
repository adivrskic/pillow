import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/utils.ts';

export interface KbdProps extends HTMLAttributes<HTMLElement> {
  /** The name of the key. */
  children?: ReactNode;
}

export const Kbd = forwardRef<HTMLElement, KbdProps>(function Kbd({ className, ...rest }, ref) {
  return <kbd {...rest} ref={ref} className={cx('pw-kbd', className)} />;
});
