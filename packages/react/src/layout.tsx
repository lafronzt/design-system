import { forwardRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { cx } from './utils.js';

type AsProp = { as?: ElementType };

export interface ContainerProps extends ComponentPropsWithoutRef<'div'>, AsProp {
  size?: 'default' | 'narrow' | 'wide' | 'prose';
}
/** Centred, gutter-padded content column. */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(
  ({ as: As = 'div', size = 'default', className, ...p }, ref) => (
    <As
      ref={ref}
      className={cx('om-container', size !== 'default' && `om-container--${size}`, className)}
      {...p}
    />
  ),
);
Container.displayName = 'Container';

export interface StackProps extends ComponentPropsWithoutRef<'div'>, AsProp {
  gap?: 'tight' | 'default' | 'loose' | 'section';
}
/** Vertical rhythm. Gap comes from density tokens, so themes control it. */
export const Stack = forwardRef<HTMLDivElement, StackProps>(
  ({ as: As = 'div', gap = 'default', className, ...p }, ref) => (
    <As
      ref={ref}
      className={cx('om-stack', gap !== 'default' && `om-stack--${gap}`, className)}
      {...p}
    />
  ),
);
Stack.displayName = 'Stack';

export interface ClusterProps extends ComponentPropsWithoutRef<'div'>, AsProp {
  justify?: 'start' | 'between';
}
/** Wrapping horizontal group (button rows, tag lists). */
export const Cluster = forwardRef<HTMLDivElement, ClusterProps>(
  ({ as: As = 'div', justify = 'start', className, ...p }, ref) => (
    <As
      ref={ref}
      className={cx('om-cluster', justify === 'between' && 'om-cluster--between', className)}
      {...p}
    />
  ),
);
Cluster.displayName = 'Cluster';

export interface GridProps extends ComponentPropsWithoutRef<'div'>, AsProp {
  /** `auto` creates an intrinsic auto-fit grid; `12` the 12-column grid. */
  columns?: 'auto' | 12;
}
export const Grid = forwardRef<HTMLDivElement, GridProps>(
  ({ as: As = 'div', columns = 12, className, ...p }, ref) => (
    <As
      ref={ref}
      className={cx('om-grid', columns === 'auto' && 'om-grid--auto', className)}
      {...p}
    />
  ),
);
Grid.displayName = 'Grid';

/** Column wrapper for the 12-column grid. Spans are mobile-first. */
export function GridItem({
  span,
  md,
  lg,
  style,
  ...p
}: ComponentPropsWithoutRef<'div'> & { span?: number; md?: number; lg?: number }) {
  const vars = { '--om-span': span, '--om-span-md': md, '--om-span-lg': lg } as React.CSSProperties;
  return <div style={{ ...vars, ...style }} {...p} />;
}

export interface DividerProps extends ComponentPropsWithoutRef<'hr'> {
  variant?: 'default' | 'strong' | 'heavy' | 'double';
  orientation?: 'horizontal' | 'vertical';
}
/** Decorative separator (role=none). Use headings, not dividers, to convey structure. */
export function Divider({
  variant = 'default',
  orientation = 'horizontal',
  className,
  ...p
}: DividerProps) {
  return (
    <hr
      role={orientation === 'vertical' ? 'separator' : 'none'}
      aria-orientation={orientation === 'vertical' ? 'vertical' : undefined}
      className={cx(
        'om-divider',
        variant !== 'default' && `om-divider--${variant}`,
        orientation === 'vertical' && 'om-divider--vertical',
        className,
      )}
      {...p}
    />
  );
}

export interface PageShellProps extends ComponentPropsWithoutRef<'div'> {
  header?: ReactNode;
  nav?: ReactNode;
  aside?: ReactNode;
  footer?: ReactNode;
  /** Label for skip link target. The main element gets id="main". */
  skipLabel?: string;
  /** Override when the document reserves the default main landmark ID. */
  mainId?: string;
}
/** Responsive page frame: sticky header, optional sidebar (≥lg) and aside (≥xl), footer, skip link. */
export function PageShell({
  header,
  nav,
  aside,
  footer,
  skipLabel = 'Skip to content',
  mainId = 'main',
  className,
  children,
  ...p
}: PageShellProps) {
  return (
    <div
      className={cx(
        'om-shell',
        !!nav && 'om-shell--sidebar om-shell--stack-nav',
        !!aside && 'om-shell--aside',
        className,
      )}
      {...p}
    >
      <a className="om-skip-link" href={`#${mainId}`}>
        {skipLabel}
      </a>
      {header && <header className="om-shell__header">{header}</header>}
      {nav && <div className="om-shell__nav">{nav}</div>}
      <main id={mainId} className="om-shell__main" tabIndex={-1}>
        {children}
      </main>
      {aside && <aside className="om-shell__aside">{aside}</aside>}
      {footer && <footer className="om-shell__footer">{footer}</footer>}
    </div>
  );
}
