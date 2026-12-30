import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react';
import { cx } from './utils.js';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ControlSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ControlSize;
  /** Shows a spinner and sets aria-busy. The button stays focusable-by-name but ignores clicks. */
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
}

const buttonClass = (variant: ButtonVariant, size: ControlSize, extra?: string) =>
  cx(
    'om-button',
    variant !== 'primary' && `om-button--${variant}`,
    size !== 'md' && `om-button--${size}`,
    extra,
  );

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading,
      leadingIcon,
      trailingIcon,
      className,
      children,
      type = 'button',
      disabled,
      onClick,
      ...p
    },
    ref,
  ) => (
    <button
      ref={ref}
      type={type}
      className={buttonClass(variant, size, className)}
      disabled={disabled}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...p}
    >
      {loading ? <span className="om-spinner" aria-hidden="true" /> : leadingIcon}
      {children}
      {!loading && trailingIcon}
    </button>
  ),
);
Button.displayName = 'Button';

export interface IconButtonProps extends Omit<
  ButtonProps,
  'leadingIcon' | 'trailingIcon' | 'children'
> {
  /** Required: icon-only controls need an accessible name. */
  label: string;
  icon: ReactNode;
}
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, icon, variant = 'ghost', size = 'md', className, type = 'button', ...p }, ref) => (
    <Button
      ref={ref}
      type={type}
      aria-label={label}
      variant={variant}
      size={size}
      className={cx('om-button--icon', className)}
      leadingIcon={
        <span aria-hidden="true" style={{ display: 'contents' }}>
          {icon}
        </span>
      }
      {...p}
    />
  ),
);
IconButton.displayName = 'IconButton';

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Marks the link as leading off-site: adds rel and a screen-reader hint. */
  external?: boolean;
}
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  ({ external, className, children, rel, target, ...p }, ref) => (
    <a
      ref={ref}
      className={cx('om-link', className)}
      rel={external ? cx('noopener', 'noreferrer', rel) : rel}
      target={external ? '_blank' : target}
      {...p}
    >
      {children}
      {external && (
        <>
          {' '}
          <span className="om-visually-hidden">(opens in a new tab)</span>
        </>
      )}
    </a>
  ),
);
Link.displayName = 'Link';
