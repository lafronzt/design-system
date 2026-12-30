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
}
/** Article or project listing without cards: a strong rule, hairline dividers, one link per row. */
export const EditorialList = forwardRef<HTMLUListElement, EditorialListProps>(
  ({ className, ...p }, ref) => (
    <ul ref={ref} className={cx('om-editorial-list', className)} {...p} />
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
}
export const EditorialListItem = forwardRef<HTMLLIElement, EditorialListItemProps>(
  ({ meta, title, headingLevel = 3, summary, aside, className, ...p }, ref) => {
    const Heading = `h${headingLevel}` as ElementType;
    return (
      <li ref={ref} className={cx('om-editorial-list__item', className)} {...p}>
        {meta ? <p className="om-overline om-editorial-list__meta">{meta}</p> : <span />}
        <div className="om-editorial-list__body">
          <Heading className="om-editorial-list__title">{title}</Heading>
          {summary ? <p className="om-editorial-list__summary">{summary}</p> : null}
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
