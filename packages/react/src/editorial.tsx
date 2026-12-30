import { forwardRef, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { cx } from './utils.js';

/* ---------- Prose ---------- */
export interface ProseProps extends ComponentPropsWithoutRef<'div'> {
  as?: ElementType;
}
/** Long-form reading text: fluid 17-19px, about 60-70 characters per line, generous leading. */
export const Prose = forwardRef<HTMLDivElement, ProseProps>(
  ({ as: As = 'div', className, ...p }, ref) => (
    <As ref={ref} className={cx('om-prose', className)} {...p} />
  ),
);
Prose.displayName = 'Prose';

/* ---------- EditorialList ---------- */
export interface EditorialListProps extends ComponentPropsWithoutRef<'ul'> {
  /** An accessible name for the list, e.g. "Essays". */
  'aria-label'?: string;
  /**
   * compact: title and date rows (e.g. "Latest writing"). dated: date column, organisation line,
   * bullets and a single-column, inline-date print layout (experience, education, certifications).
   */
  variant?: 'default' | 'compact' | 'dated';
}
/** Article or project listing without cards: a strong rule, hairline dividers, one link per row. */
export const EditorialList = forwardRef<HTMLUListElement, EditorialListProps>(
  ({ variant = 'default', className, ...p }, ref) => (
    <ul
      ref={ref}
      className={cx(
        'om-editorial-list',
        variant !== 'default' && `om-editorial-list--${variant}`,
        className,
      )}
      {...p}
    />
  ),
);
EditorialList.displayName = 'EditorialList';

export interface EditorialListItemProps extends Omit<ComponentPropsWithoutRef<'li'>, 'title'> {
  /** Small label column: date, category, reading time. */
  meta?: ReactNode;
  /** The entry title. Put the single link inside, e.g. <a href="...">Title</a>. */
  title: ReactNode;
  /** Heading level for the title. Match the surrounding outline. */
  headingLevel?: 2 | 3 | 4;
  summary?: ReactNode;
  /** Secondary line under the summary: tags, status. */
  aside?: ReactNode;
  /** Dated variant: a badge beside the title, e.g. "Renewed". */
  badge?: ReactNode;
  /** Dated variant: dates shown inline after the title in print, e.g. "Mar 2021 - Present". */
  printDate?: ReactNode;
  /** Dated variant: the organisation or issuer line. */
  org?: ReactNode;
  /** Dated variant: makes the organisation a link. */
  orgHref?: string;
  /** Dated variant: a logo of one text line, shown on screen only. Uses currentColor; give an inline <svg>. */
  orgLogo?: ReactNode;
  /** Dated variant: bullet points. */
  bullets?: ReactNode[];
}
export const EditorialListItem = forwardRef<HTMLLIElement, EditorialListItemProps>(
  (
    {
      meta,
      title,
      headingLevel = 3,
      summary,
      aside,
      badge,
      printDate,
      org,
      orgHref,
      orgLogo,
      bullets,
      className,
      ...p
    },
    ref,
  ) => {
    const Heading = `h${headingLevel}` as ElementType;
    return (
      <li ref={ref} className={cx('om-editorial-list__item', className)} {...p}>
        {meta ? <p className="om-overline om-editorial-list__meta">{meta}</p> : <span />}
        <div className="om-editorial-list__body">
          <Heading className="om-editorial-list__title">
            {title}
            {badge ? (
              <>
                {' '}
                <span className="om-badge">{badge}</span>
              </>
            ) : null}
            {printDate ? (
              <span className="om-editorial-list__print-date"> | {printDate}</span>
            ) : null}
          </Heading>
          {org ? (
            <p className="om-editorial-list__org">
              {(() => {
                const inner = (
                  <>
                    {orgLogo ? (
                      <span className="om-editorial-list__logo" aria-hidden="true">
                        {orgLogo}
                      </span>
                    ) : null}
                    {org}
                  </>
                );
                return orgHref ? <a href={orgHref}>{inner}</a> : inner;
              })()}
            </p>
          ) : null}
          {summary ? <p className="om-editorial-list__summary">{summary}</p> : null}
          {bullets?.length ? (
            <ul className="om-editorial-list__bullets">
              {bullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          ) : null}
          {aside ? <p className="om-editorial-list__aside om-body-sm">{aside}</p> : null}
        </div>
      </li>
    );
  },
);
EditorialListItem.displayName = 'EditorialListItem';

/* ---------- Feature ---------- */
export interface FeatureProps extends ComponentPropsWithoutRef<'section'> {
  as?: ElementType;
}
/** A deep Oxblood panel for one selected editorial moment per view. Not a card; do not nest it. */
export const Feature = forwardRef<HTMLElement, FeatureProps>(
  ({ as: As = 'section', className, ...p }, ref) => (
    <As ref={ref} className={cx('om-feature', className)} {...p} />
  ),
);
Feature.displayName = 'Feature';
