import {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from 'react';
import { Badge, Card, type BadgeTone } from './surfaces.js';
import { Navigation, type NavItem } from './navigation.js';
import { cx } from './utils.js';

/* ---------- SiteHeader ---------- */
export interface SiteHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'children'> {
  /** The wordmark link. `secondary` is optional supporting text such as pronouns. */
  brand: { href: string; name: ReactNode; secondary?: ReactNode };
  /** Primary navigation. Set `current` on the active item. */
  items: NavItem[];
  /** Accessible name of the navigation landmark. */
  navLabel?: string;
  /** Visible text of the narrow-screen toggle. */
  menuLabel?: string;
  /** Use the La Fronz Red signature for the top rule instead of the default Oxblood. */
  signature?: boolean;
}
/**
 * Accent rule, wordmark and primary navigation. Below md the links collapse behind a labelled
 * toggle once JavaScript has run (Escape closes it and restores focus); before that, and without
 * JavaScript, every link stays visible. Hidden in print.
 */
export function SiteHeader({
  brand,
  items,
  navLabel = 'Main navigation',
  menuLabel = 'Menu',
  signature,
  className,
  ...p
}: SiteHeaderProps) {
  const navId = useId();
  // False during server rendering and hydration, true on the client: the toggle only appears once enhanced.
  const enhanced = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = header.current;
    if (!el || !open) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      setOpen(false);
      toggle.current?.focus();
    };
    el.addEventListener('keydown', onKey);
    return () => el.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      ref={header}
      className={cx(
        'om-shell__header om-site-header',
        signature && 'om-site-header--signature',
        className,
      )}
      data-om-print-hide
      data-enhanced={enhanced ? '' : undefined}
      data-open={enhanced && open ? '' : undefined}
      {...p}
    >
      <div className="om-container om-site-header__inner">
        <a className="om-site-header__brand" href={brand.href}>
          {brand.name}
          {brand.secondary ? (
            <>
              {' '}
              <span className="om-site-header__brand-secondary">{brand.secondary}</span>
            </>
          ) : null}
        </a>
        <button
          ref={toggle}
          className="om-button om-button--ghost om-site-header__toggle"
          type="button"
          hidden={!enhanced}
          aria-expanded={open}
          aria-controls={navId}
          onClick={() => setOpen((v) => !v)}
        >
          {menuLabel}
        </button>
        <Navigation
          id={navId}
          className="om-site-header__nav"
          aria-label={navLabel}
          items={items}
          orientation="horizontal"
        />
      </div>
    </header>
  );
}

/* ---------- SiteFooter ---------- */
export interface SiteFooterProps extends Omit<ComponentPropsWithoutRef<'footer'>, 'children'> {
  /** Optional heading above the contact details. */
  heading?: ReactNode;
  /** Contact details, rendered inside an <address>. */
  contact?: ReactNode;
  /** Social links slot, typically a LinkList with variant="icons". */
  social?: ReactNode;
  /** Support or donation link. */
  support?: ReactNode;
  /** Copyright line. */
  legal?: ReactNode;
}
/** Contact, social links, support link and copyright. Stacks on narrow screens; hidden in print. */
export function SiteFooter({
  heading,
  contact,
  social,
  support,
  legal,
  className,
  ...p
}: SiteFooterProps) {
  return (
    <footer className={cx('om-shell__footer om-site-footer', className)} data-om-print-hide {...p}>
      <div className="om-container om-site-footer__inner">
        {heading || contact ? (
          <div className="om-site-footer__contact-block">
            {heading ? <h2 className="om-site-footer__heading">{heading}</h2> : null}
            {contact ? <address className="om-site-footer__contact">{contact}</address> : null}
          </div>
        ) : null}
        {social ? <div className="om-site-footer__social">{social}</div> : null}
        {support ? <p className="om-site-footer__support">{support}</p> : null}
        {legal ? <p className="om-site-footer__legal">{legal}</p> : null}
      </div>
    </footer>
  );
}

/* ---------- Section and PageHeader ---------- */
export interface SectionProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  title: ReactNode;
  /** Heading level of the title. Match the surrounding outline. */
  headingLevel?: 2 | 3;
  as?: ElementType;
}
/** Vertical rhythm, with a hairline divider between adjacent sections. */
export function Section({
  title,
  headingLevel = 2,
  as: As = 'section',
  className,
  children,
  ...p
}: SectionProps) {
  const id = useId();
  const Heading = `h${headingLevel}` as ElementType;
  return (
    <As className={cx('om-section', className)} aria-labelledby={id} {...p}>
      <Heading className="om-section__title" id={id}>
        {title}
      </Heading>
      {children}
    </As>
  );
}

export interface PageHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'title'> {
  title: ReactNode;
  lead?: ReactNode;
}
/** Page title (h1) with an optional lead paragraph at the reading measure. */
export function PageHeader({ title, lead, className, ...p }: PageHeaderProps) {
  return (
    <header className={cx('om-page-header', className)} {...p}>
      <h1 className="om-page-header__title">{title}</h1>
      {lead ? <p className="om-page-header__lead">{lead}</p> : null}
    </header>
  );
}

/* ---------- Hero ---------- */
export interface HeroProps extends Omit<ComponentPropsWithoutRef<'section'>, 'title'> {
  title: ReactNode;
  intro?: ReactNode;
  /** A short status line such as "Currently Platform Engineer at …". */
  status?: { label: ReactNode; children: ReactNode };
  /** Action cluster, typically buttons. */
  actions?: ReactNode;
  /** Optional portrait, e.g. a <picture>. Provide its own alt text. */
  portrait?: ReactNode;
  /** Use the La Fronz Red signature for the rule instead of the default Oxblood. */
  signature?: boolean;
}
/** Short rule, display heading, intro, status, actions and an optional small portrait. */
export function Hero({
  title,
  intro,
  status,
  actions,
  portrait,
  signature,
  className,
  ...p
}: HeroProps) {
  const id = useId();
  return (
    <section
      className={cx('om-hero', signature && 'om-hero--signature', className)}
      aria-labelledby={id}
      {...p}
    >
      <div className="om-hero__copy">
        <h1 className="om-display om-hero__title" id={id}>
          {title}
        </h1>
        {intro ? <p className="om-hero__intro">{intro}</p> : null}
        {status ? (
          <p className="om-hero__status">
            <span className="om-hero__status-label">{status.label}</span> {status.children}
          </p>
        ) : null}
        {actions ? (
          <p className="om-hero__actions" data-om-print-hide>
            {actions}
          </p>
        ) : null}
      </div>
      {portrait ? (
        <div className="om-hero__portrait" data-om-print-hide>
          {portrait}
        </div>
      ) : null}
    </section>
  );
}

/* ---------- TagList ---------- */
export interface TagListProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  /** Required accessible name, e.g. "Technologies". Use aria-labelledby instead beside a visible label. */
  'aria-label'?: string;
  /** badges (default): non-interactive badges. links: pass <a> elements for quiet topic links. */
  variant?: 'badges' | 'links';
  tags: ReactNode[];
}
/** Labelled, wrapping, non-interactive badges. Use FilterGroup for interactive filtering. */
export function TagList({ tags, variant = 'badges', className, ...p }: TagListProps) {
  return (
    <ul
      className={cx('om-tag-list', variant === 'links' && 'om-tag-list--links', className)}
      {...p}
    >
      {tags.map((t, i) => (
        <li key={i} className={variant === 'badges' ? 'om-badge' : undefined}>
          {t}
        </li>
      ))}
    </ul>
  );
}

/* ---------- EntryCard ---------- */
export interface EntryCardFact {
  term: ReactNode;
  description: ReactNode;
}
export interface EntryCardProps extends Omit<ComponentPropsWithoutRef<'article'>, 'title'> {
  /** Decorative icon (hidden from assistive technology). */
  icon?: ReactNode;
  title: ReactNode;
  /** When set, the title is a link. */
  href?: string;
  headingLevel?: 2 | 3 | 4;
  status?: { label: ReactNode; tone?: BadgeTone };
  /** Date or other short metadata, shown beside the status. */
  date?: ReactNode;
  summary?: ReactNode;
  facts?: EntryCardFact[];
  tags?: ReactNode[];
  tagsLabel?: string;
  /** Footer link row, aligned to the card bottom. Give repeated links visually hidden text. */
  links?: ReactNode;
  compact?: boolean;
  /** Add the accent rule. Default true. */
  accent?: boolean;
  /** Use inside an .om-carousel__track. */
  slide?: boolean;
}
/** An entry pattern built on Card: projects, lab entries and notes. One level only; never nest. */
export function EntryCard({
  icon,
  title,
  href,
  headingLevel = 3,
  status,
  date,
  summary,
  facts,
  tags,
  tagsLabel = 'Tags',
  links,
  compact,
  accent = true,
  slide,
  className,
  ...p
}: EntryCardProps) {
  const Heading = `h${headingLevel}` as ElementType;
  return (
    <Card
      as="article"
      variant={accent ? 'accent' : 'default'}
      className={cx(
        'om-entry-card',
        compact && 'om-entry-card--compact',
        slide && 'om-carousel__slide',
        className,
      )}
      {...p}
    >
      <div className="om-entry-card__head">
        {icon ? (
          <span className="om-entry-card__icon" aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <div>
          <Heading className="om-card__title om-entry-card__title">
            {href ? <a href={href}>{title}</a> : title}
          </Heading>
          {status || date ? (
            <p className="om-entry-card__meta">
              {status ? <Badge tone={status.tone}>{status.label}</Badge> : null}
              {date ? <span>{date}</span> : null}
            </p>
          ) : null}
        </div>
      </div>
      {summary ? <p className="om-entry-card__summary">{summary}</p> : null}
      {facts?.length ? (
        <dl className="om-entry-card__facts">
          {facts.map((f, i) => (
            <div key={i}>
              <dt>{f.term}</dt>
              <dd>{f.description}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {tags?.length ? <TagList aria-label={tagsLabel} tags={tags} /> : null}
      {links ? <p className="om-entry-card__links">{links}</p> : null}
    </Card>
  );
}

/* ---------- LinkList ---------- */
export interface LinkListItem extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  /** Visible text, or the accessible name for the icon-only variant. */
  label: string;
  /** Decorative icon (hidden from assistive technology). Required for variant="icons". */
  icon?: ReactNode;
  /** Shorthand for rel="me" (identity links). */
  me?: boolean;
}
export interface LinkListProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  /** Required accessible name, e.g. "Social profiles". */
  'aria-label': string;
  items: LinkListItem[];
  /** icons: icon-only (label becomes the accessible name). inline: icon and text. tiles: grid. */
  variant?: 'icons' | 'inline' | 'tiles';
}
/** Social and profile links in three variants. rel="me" is preserved. */
export function LinkList({ items, variant = 'inline', className, ...p }: LinkListProps) {
  return (
    <ul className={cx('om-link-list', `om-link-list--${variant}`, className)} role="list" {...p}>
      {items.map(({ label, icon, me, rel, className: c, ...a }, i) => {
        const relValue = me ? cx('me', rel) : rel;
        return (
          <li key={i}>
            {variant === 'icons' ? (
              <a
                className={cx('om-button om-button--ghost om-button--icon', c)}
                rel={relValue}
                aria-label={label}
                {...a}
              >
                <span aria-hidden="true">{icon}</span>
              </a>
            ) : (
              <a className={cx('om-link-list__link', c)} rel={relValue} {...a}>
                {icon ? (
                  <span className="om-link-list__icon" aria-hidden="true">
                    {icon}
                  </span>
                ) : null}
                {label}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
