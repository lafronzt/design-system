import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { Accordion as RxAccordion, Tabs as RxTabs } from 'radix-ui';
import { cx } from './utils.js';

/* ---------- Tabs ---------- */
export interface TabItem {
  value: string;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}
export interface TabsProps extends Omit<ComponentPropsWithoutRef<typeof RxTabs.Root>, 'children'> {
  items: TabItem[];
  /** Accessible name for the tab list. */
  label: string;
}
/** Automatic activation, arrow-key navigation, Home/End. Use for peer views of the same content, not for navigation between pages. */
export function Tabs({ items, label, defaultValue, className, ...p }: TabsProps) {
  return (
    <RxTabs.Root
      className={cx('om-tabs', className)}
      defaultValue={defaultValue ?? items[0]?.value}
      {...p}
    >
      <RxTabs.List className="om-tabs__list" aria-label={label}>
        {items.map((t) => (
          <RxTabs.Trigger
            key={t.value}
            value={t.value}
            disabled={t.disabled}
            className="om-tabs__trigger"
          >
            {t.label}
          </RxTabs.Trigger>
        ))}
      </RxTabs.List>
      {items.map((t) => (
        <RxTabs.Content key={t.value} value={t.value} className="om-tabs__content">
          {t.content}
        </RxTabs.Content>
      ))}
    </RxTabs.Root>
  );
}

/* ---------- Accordion ---------- */
export interface AccordionItemSpec {
  value: string;
  title: ReactNode;
  content: ReactNode;
}
export type AccordionProps = (
  | ({ type: 'single'; collapsible?: boolean } & Omit<
      ComponentPropsWithoutRef<typeof RxAccordion.Root>,
      'type' | 'children'
    >)
  | ({ type: 'multiple' } & Omit<
      ComponentPropsWithoutRef<typeof RxAccordion.Root>,
      'type' | 'children'
    >)
) & { items: AccordionItemSpec[] };
export function Accordion({ items, className, ...p }: AccordionProps) {
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <RxAccordion.Root className={cx('om-accordion', className)} {...(p as any)}>
      {items.map((it) => (
        <RxAccordion.Item key={it.value} value={it.value} className="om-accordion__item">
          <RxAccordion.Header className="om-accordion__header">
            <RxAccordion.Trigger className="om-accordion__trigger">{it.title}</RxAccordion.Trigger>
          </RxAccordion.Header>
          <RxAccordion.Content className="om-accordion__content">{it.content}</RxAccordion.Content>
        </RxAccordion.Item>
      ))}
    </RxAccordion.Root>
  );
}

/* ---------- Navigation ---------- */
export interface NavItem extends AnchorHTMLAttributes<HTMLAnchorElement> {
  label: ReactNode;
  current?: boolean;
}
export interface NavigationProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'children'> {
  /** Required: distinguishes multiple nav landmarks. */
  'aria-label': string;
  items: NavItem[];
  orientation?: 'vertical' | 'horizontal';
}
export function Navigation({ items, orientation = 'vertical', className, ...p }: NavigationProps) {
  return (
    <nav className={className} {...p}>
      <ul
        className={cx('om-nav', orientation === 'horizontal' && 'om-nav--horizontal')}
        role="list"
      >
        {items.map(({ label, current, className: c, ...a }, i) => (
          <li key={i}>
            <a className={cx('om-nav__link', c)} aria-current={current ? 'page' : undefined} {...a}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/* ---------- Breadcrumbs ---------- */
export interface Crumb {
  label: ReactNode;
  href?: string;
}
export function Breadcrumbs({ items, label = 'Breadcrumb' }: { items: Crumb[]; label?: string }) {
  return (
    <nav className="om-breadcrumbs" aria-label={label}>
      <ol>
        {items.map((c, i) => (
          <li key={i}>
            {c.href && i < items.length - 1 ? (
              <a href={c.href}>{c.label}</a>
            ) : (
              <span aria-current={i === items.length - 1 ? 'page' : undefined}>{c.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Pagination ---------- */
export interface PaginationProps {
  page: number;
  pageCount: number;
  /** Build an href for a page number. */
  hrefFor?: (page: number) => string;
  onPageChange?: (page: number) => void;
  label?: string;
}
/** Compact page list with ellipses. Links when hrefFor is given (preferred for crawlable lists), otherwise buttons. */
export function Pagination({
  page,
  pageCount,
  hrefFor,
  onPageChange,
  label = 'Pagination',
}: PaginationProps) {
  const pages = pageWindow(page, pageCount);
  const item = (
    p: number,
    content: ReactNode,
    aria: string | undefined,
    disabled = false,
    current = false,
  ) => {
    const common = {
      className: 'om-pagination__link',
      'aria-label': aria,
      'aria-current': current ? ('page' as const) : undefined,
      'aria-disabled': disabled || undefined,
    };
    return hrefFor ? (
      <a
        {...common}
        href={disabled ? undefined : hrefFor(p)}
        onClick={(e) => {
          if (
            onPageChange &&
            !disabled &&
            e.button === 0 &&
            !e.altKey &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.shiftKey
          ) {
            e.preventDefault();
            onPageChange(p);
          }
        }}
      >
        {content}
      </a>
    ) : (
      <button
        type="button"
        {...common}
        style={{ background: 'none' }}
        disabled={disabled || !onPageChange}
        onClick={() => onPageChange?.(p)}
      >
        {content}
      </button>
    );
  };
  return (
    <nav className="om-pagination" aria-label={label}>
      <ul role="list">
        <li>{item(page - 1, <span aria-hidden="true">‹</span>, 'Previous page', page <= 1)}</li>
        {pages.map((p, i) => (
          <li key={`${p}-${i}`}>
            {p === '…' ? (
              <span className="om-pagination__link" aria-hidden="true">
                …
              </span>
            ) : (
              item(p, p, `Page ${p}`, false, p === page)
            )}
          </li>
        ))}
        <li>{item(page + 1, <span aria-hidden="true">›</span>, 'Next page', page >= pageCount)}</li>
      </ul>
    </nav>
  );
}
export function pageWindow(page: number, count: number): (number | '…')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1);
  const set = new Set(
    [1, 2, count - 1, count, page - 1, page, page + 1].filter((n) => n >= 1 && n <= count),
  );
  const sorted = [...set].sort((a, b) => a - b);
  const out: (number | '…')[] = [];
  sorted.forEach((n, i) => {
    if (i && n - (sorted[i - 1] as number) > 1) out.push('…');
    out.push(n);
  });
  return out;
}

export const NavLink = forwardRef<
  HTMLAnchorElement,
  AnchorHTMLAttributes<HTMLAnchorElement> & { current?: boolean }
>(({ current, className, ...p }, ref) => (
  // eslint-disable-next-line jsx-a11y/anchor-has-content -- children arrive via {...p}
  <a
    ref={ref}
    className={cx('om-nav__link', className)}
    aria-current={current ? 'page' : undefined}
    {...p}
  />
));
NavLink.displayName = 'NavLink';
