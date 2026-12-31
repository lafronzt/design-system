import {
  Fragment,
  forwardRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from 'react';
import { Dialog as RxDialog, DropdownMenu as RxMenu, Tooltip as RxTooltip } from 'radix-ui';
import { CircleCheck, Info, OctagonAlert, TriangleAlert, X } from 'lucide-react';
import { cx } from './utils.js';
import { IconButton } from './actions.js';

/* ---------- Card ---------- */
export interface CardProps extends ComponentPropsWithoutRef<'div'> {
  as?: ElementType;
  variant?: 'default' | 'accent' | 'flat' | 'link';
  /** Tighter padding and gap. Combine with any variant. */
  compact?: boolean;
  interactive?: boolean;
  /** variant="link": the whole card is this one link (an <a>); do not put other links or buttons inside. */
  href?: string;
  rel?: string;
  target?: string;
}
/** One surface level. Do not nest cards inside cards. */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ as, variant = 'default', compact, interactive, className, ...p }, ref) => {
    const As: ElementType = as ?? (variant === 'link' && p.href ? 'a' : 'div');
    return (
      <As
        ref={ref}
        className={cx(
          'om-card',
          variant !== 'default' && `om-card--${variant}`,
          compact && 'om-card--compact',
          interactive && 'om-card--interactive',
          className,
        )}
        {...p}
      />
    );
  },
);
Card.displayName = 'Card';
export const CardTitle = ({
  as: As = 'h3',
  className,
  ...p
}: ComponentPropsWithoutRef<'h3'> & { as?: ElementType }) => (
  <As className={cx('om-card__title', className)} {...p} />
);
export const CardDescription = ({
  as: As = 'p',
  className,
  ...p
}: ComponentPropsWithoutRef<'p'> & { as?: ElementType }) => (
  <As className={cx('om-card__description', className)} {...p} />
);
export const CardFooter = ({ className, ...p }: ComponentPropsWithoutRef<'div'>) => (
  <div className={cx('om-card__footer', className)} {...p} />
);

/* ---------- Badge ---------- */
export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'accent';
export type BadgeTone = Tone | 'signature' | 'expression';
export interface BadgeProps extends ComponentPropsWithoutRef<'span'> {
  tone?: BadgeTone;
}
/** Status label. Always contains text; colour is reinforcement only. */
export const Badge = ({ tone = 'neutral', className, ...p }: BadgeProps) => (
  <span className={cx('om-badge', tone !== 'neutral' && `om-badge--${tone}`, className)} {...p} />
);

/* ---------- Alert ---------- */
const alertIcons = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: OctagonAlert,
} as const;
export interface AlertProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  tone?: keyof typeof alertIcons;
  title?: ReactNode;
}
/** role=alert for danger/warning (assertive), role=status otherwise (polite). */
export const Alert = ({ tone = 'info', title, className, children, role, ...p }: AlertProps) => {
  const Icon = alertIcons[tone];
  return (
    <div
      role={role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status')}
      className={cx('om-alert', tone !== 'info' && `om-alert--${tone}`, className)}
      {...p}
    >
      <Icon className="om-alert__icon" aria-hidden="true" />
      <div className="om-alert__body">
        {title && <p className="om-alert__title">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};

/* ---------- Dialog ---------- */
export interface DialogProps {
  /** Target inside the active theme scope when it differs from the document. */
  portalContainer?: HTMLElement | null;
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
  /** Buttons rendered right-aligned; wrap dismissing ones in <DialogClose asChild>. */
  actions?: ReactNode;
}
export function Dialog({
  trigger,
  title,
  description,
  children,
  actions,
  portalContainer,
  ...root
}: DialogProps) {
  return (
    <RxDialog.Root {...root}>
      {trigger && <RxDialog.Trigger asChild>{trigger}</RxDialog.Trigger>}
      <RxDialog.Portal container={portalContainer}>
        <RxDialog.Overlay className="om-dialog__overlay" />
        <RxDialog.Content
          className="om-dialog__content"
          {...(description ? {} : { 'aria-describedby': undefined })}
        >
          <RxDialog.Title className="om-dialog__title">{title}</RxDialog.Title>
          {description ? (
            <RxDialog.Description className="om-dialog__description">
              {description}
            </RxDialog.Description>
          ) : null}
          {children}
          {actions && <div className="om-dialog__actions">{actions}</div>}
          <RxDialog.Close asChild>
            <IconButton
              className="om-dialog__close"
              label="Close dialog"
              icon={<X size={20} />}
              size="sm"
            />
          </RxDialog.Close>
        </RxDialog.Content>
      </RxDialog.Portal>
    </RxDialog.Root>
  );
}
export const DialogClose = RxDialog.Close;

/* ---------- Tooltip ---------- */
export const TooltipProvider = RxTooltip.Provider;
export interface TooltipProps {
  /** Target inside the active theme scope when it differs from the document. */
  portalContainer?: HTMLElement | null;
  content: ReactNode;
  children: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delayDuration?: number;
}
/** Supplementary text only. Never put essential information or interactive content in a tooltip. */
export function Tooltip({
  content,
  children,
  side = 'top',
  delayDuration = 300,
  portalContainer,
}: TooltipProps) {
  return (
    <RxTooltip.Provider delayDuration={delayDuration}>
      <RxTooltip.Root>
        <RxTooltip.Trigger asChild>{children}</RxTooltip.Trigger>
        <RxTooltip.Portal container={portalContainer}>
          <RxTooltip.Content className="om-tooltip" side={side} sideOffset={6}>
            {content}
            <RxTooltip.Arrow className="om-tooltip__arrow" />
          </RxTooltip.Content>
        </RxTooltip.Portal>
      </RxTooltip.Root>
    </RxTooltip.Provider>
  );
}

/* ---------- Dropdown menu ---------- */
export interface MenuItemSpec {
  label: ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
  icon?: ReactNode;
  /** Renders a separator before this item. */
  separatorBefore?: boolean;
}
export interface DropdownMenuProps {
  /** Target inside the active theme scope when it differs from the document. */
  portalContainer?: HTMLElement | null;
  trigger: ReactNode;
  label?: string;
  items: MenuItemSpec[];
  align?: 'start' | 'center' | 'end';
}
export function DropdownMenu({
  trigger,
  label,
  items,
  align = 'start',
  portalContainer,
}: DropdownMenuProps) {
  return (
    <RxMenu.Root>
      <RxMenu.Trigger asChild>{trigger}</RxMenu.Trigger>
      <RxMenu.Portal container={portalContainer}>
        <RxMenu.Content className="om-menu__content" align={align} sideOffset={4}>
          {label && <RxMenu.Label className="om-menu__label">{label}</RxMenu.Label>}
          {items.map((it, i) => (
            <Fragment key={i}>
              {it.separatorBefore && <RxMenu.Separator className="om-menu__separator" />}
              <RxMenu.Item
                className={cx('om-menu__item', it.danger && 'om-menu__item--danger')}
                disabled={it.disabled}
                onSelect={it.onSelect}
              >
                {it.icon && (
                  <span aria-hidden="true" style={{ display: 'contents' }}>
                    {it.icon}
                  </span>
                )}
                {it.label}
              </RxMenu.Item>
            </Fragment>
          ))}
        </RxMenu.Content>
      </RxMenu.Portal>
    </RxMenu.Root>
  );
}
