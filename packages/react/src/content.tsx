import {
  type AnchorHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from 'react';
import { cx } from './utils.js';

/* ---------- DescriptionList ---------- */
export interface DescriptionListProps extends ComponentPropsWithoutRef<'dl'> {
  /** stacked: term above description (default). side: term column beside it (stacked below sm). */
  variant?: 'stacked' | 'side';
  /** Hairline rules between items. */
  divided?: boolean;
}
/** A <dl> for facts and FAQs. Wrap each pair in DescriptionItem. */
export function DescriptionList({
  variant = 'stacked',
  divided,
  className,
  ...p
}: DescriptionListProps) {
  return (
    <dl
      className={cx(
        'om-dl',
        variant === 'side' && 'om-dl--side',
        divided && 'om-dl--divided',
        className,
      )}
      {...p}
    />
  );
}
export interface DescriptionItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  term: ReactNode;
}
export function DescriptionItem({ term, children, className, ...p }: DescriptionItemProps) {
  return (
    <div className={cx('om-dl__item', className)} {...p}>
      <dt className="om-dl__term">{term}</dt>
      <dd className="om-dl__description">{children}</dd>
    </div>
  );
}

/* ---------- IconTile and Media ---------- */
export interface IconTileProps extends ComponentPropsWithoutRef<'span'> {
  /** Render a link tile. Provide an accessible name with aria-label. */
  href?: string;
  rel?: string;
  'aria-label'?: string;
}
/** Square accent tile at the comfortable target size. Decorative unless it has an href. */
export function IconTile({ href, rel, className, children, ...p }: IconTileProps) {
  return href ? (
    <a
      className={cx('om-icon-tile', className)}
      href={href}
      rel={rel}
      {...(p as AnchorHTMLAttributes<HTMLAnchorElement>)}
    >
      <span aria-hidden="true">{children}</span>
    </a>
  ) : (
    <span className={cx('om-icon-tile', className)} aria-hidden="true" {...p}>
      {children}
    </span>
  );
}

export interface MediaProps extends Omit<ComponentPropsWithoutRef<'article'>, 'title'> {
  /** Decorative icon shown in a tile. */
  icon?: ReactNode;
  title: ReactNode;
  headingLevel?: 2 | 3 | 4;
  /** Link row. Keep link text unique or add visually hidden text. */
  actions?: ReactNode;
  as?: ElementType;
}
/** Tile, title, text and actions, with clear space between stacked items. */
export function Media({
  icon,
  title,
  headingLevel = 3,
  actions,
  as: As = 'article',
  className,
  children,
  ...p
}: MediaProps) {
  const Heading = `h${headingLevel}` as ElementType;
  return (
    <As className={cx('om-media', className)} {...p}>
      {icon ? <IconTile>{icon}</IconTile> : null}
      <div className="om-media__body">
        <Heading className="om-media__title">{title}</Heading>
        {children ? <p className="om-media__text">{children}</p> : null}
        {actions ? <p className="om-media__actions">{actions}</p> : null}
      </div>
    </As>
  );
}

/* ---------- SkillGrid and CheckList ---------- */
export interface SkillGridItem {
  /** Visible label. Always shown, so icons are never the only cue. */
  label: string;
  icon?: ReactNode;
  href?: string;
}
export interface SkillGridProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  /** Required accessible name, e.g. "Programming languages". */
  'aria-label': string;
  items: SkillGridItem[];
}
/** Icon above a visible label, optionally linked. Prints as a dot-separated text list without icons. */
export function SkillGrid({ items, className, ...p }: SkillGridProps) {
  return (
    <ul className={cx('om-skill-grid', className)} role="list" {...p}>
      {items.map(({ label, icon, href }, i) => {
        const content = (
          <>
            {icon ? (
              <span className="om-skill-grid__icon" aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <span className="om-skill-grid__label">{label}</span>
          </>
        );
        return (
          <li key={i} className="om-skill-grid__item">
            {href ? (
              <a className="om-skill-grid__content" href={href}>
                {content}
              </a>
            ) : (
              <span className="om-skill-grid__content">{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export interface CheckListProps extends Omit<ComponentPropsWithoutRef<'ul'>, 'children'> {
  items: ReactNode[];
}
/** Bullets with a drawn check mark. Prints as one dot-separated line. */
export function CheckList({ items, className, ...p }: CheckListProps) {
  return (
    <ul className={cx('om-check-list', className)} role="list" {...p}>
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

/* ---------- PrintHeader ---------- */
export interface PrintHeaderProps extends Omit<
  ComponentPropsWithoutRef<'header'>,
  'children' | 'role'
> {
  name: ReactNode;
  site?: { href: string; label: ReactNode };
  /** The job title or role line (not the ARIA role). */
  jobTitle?: ReactNode;
  summary?: ReactNode;
}
/** Name, site URL, role and summary. Hidden on screen; load `@lafronzt/core/print.css`. */
export function PrintHeader({ name, site, jobTitle, summary, className, ...p }: PrintHeaderProps) {
  return (
    <header className={cx('om-print-header', className)} {...p}>
      <div className="om-print-header__identity">
        <strong className="om-print-header__name">{name}</strong>
        {site ? (
          <a className="om-print-header__site" href={site.href}>
            {site.label}
          </a>
        ) : null}
      </div>
      {jobTitle ? <p className="om-print-header__role">{jobTitle}</p> : null}
      {summary ? <p className="om-print-header__summary">{summary}</p> : null}
    </header>
  );
}
