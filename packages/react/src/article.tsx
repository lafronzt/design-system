import { useId, type ComponentPropsWithoutRef, type ElementType, type ReactNode } from 'react';
import { TagList } from './site.js';
import { cx } from './utils.js';

/* ---------- ArticleMeta ---------- */
export interface ArticleDate {
  /** Machine-readable value for <time datetime>, e.g. "2026-01-12". */
  date: string;
  /** Visible text, e.g. "January 12, 2026". */
  label: string;
}
export interface ArticleMetaProps extends Omit<ComponentPropsWithoutRef<'p'>, 'children'> {
  author?: { name: string; href?: string };
  published: ArticleDate;
  /** Omit when the update adds no information. */
  updated?: ArticleDate;
}
/** Author and machine-readable dates in one wrapping row. */
export function ArticleMeta({ author, published, updated, className, ...p }: ArticleMetaProps) {
  return (
    <p className={cx('om-article-meta', className)} {...p}>
      {author ? (
        <span>
          Written by {author.href ? <a href={author.href}>{author.name}</a> : author.name}
        </span>
      ) : null}
      <span>
        Published <time dateTime={published.date}>{published.label}</time>
      </span>
      {updated ? (
        <span>
          Updated <time dateTime={updated.date}>{updated.label}</time>
        </span>
      ) : null}
    </p>
  );
}

/* ---------- ArticleHeader ---------- */
export interface ArticleHeaderProps extends Omit<ComponentPropsWithoutRef<'header'>, 'title'> {
  title: ReactNode;
  /** Level of the title. Defaults to 1; the title is plain text, not a link. */
  headingLevel?: 1 | 2;
  /** An outbound project or source link shown under the title. */
  source?: { href: string; label: ReactNode };
  /** Labelled topic links. Hidden in print when printHideTopics is true (default). */
  topics?: { label: ReactNode; items: { href: string; label: ReactNode }[] };
  /** The byline. Pass an ArticleMeta. */
  meta?: ReactNode;
  /** Print-only "Read online" line. */
  printSource?: { href: string; label: ReactNode };
}
/** Title, source link, labelled topics and byline, aligned to the prose measure. */
export function ArticleHeader({
  title,
  headingLevel = 1,
  source,
  topics,
  meta,
  printSource,
  className,
  ...p
}: ArticleHeaderProps) {
  const Heading = `h${headingLevel}` as ElementType;
  const labelId = useId();
  return (
    <header className={cx('om-article-header', className)} {...p}>
      <Heading className="om-article-header__title">{title}</Heading>
      {source ? (
        <p className="om-article-header__source">
          <a href={source.href} rel="noopener">
            {source.label}
          </a>
        </p>
      ) : null}
      {topics?.items.length ? (
        <div className="om-article-header__topics" data-om-print-hide>
          <span id={labelId}>{topics.label}</span>
          <TagList
            variant="links"
            aria-labelledby={labelId}
            tags={topics.items.map((t) => (
              <a key={t.href} href={t.href}>
                {t.label}
              </a>
            ))}
          />
        </div>
      ) : null}
      {meta}
      {printSource ? (
        <p className="om-print-only">
          Read online <a href={printSource.href}>{printSource.label}</a>
        </p>
      ) : null}
    </header>
  );
}

/* ---------- Series ---------- */
export interface SeriesPart {
  title: ReactNode;
  href: string;
}
export interface SeriesProps extends Omit<ComponentPropsWithoutRef<'nav'>, 'title'> {
  /** Series name, linked to the series page. */
  title: ReactNode;
  href: string;
  parts: SeriesPart[];
  /** href of the part being read. It renders as text with aria-current="page". */
  current: string;
  /** Defaults to 2, so it follows the article h1. Match your outline. */
  headingLevel?: 2 | 3 | 4;
}
/** Ordered series navigation. Renders nothing until at least two parts are published. */
export function Series({
  title,
  href,
  parts,
  current,
  headingLevel = 2,
  className,
  ...p
}: SeriesProps) {
  const id = useId();
  if (parts.length < 2) return null;
  const Heading = `h${headingLevel}` as ElementType;
  return (
    <nav className={cx('om-series', className)} aria-labelledby={id} data-om-print-hide {...p}>
      <Heading className="om-h4" id={id}>
        Series:{' '}
        <a className="om-link" href={href}>
          {title}
        </a>
      </Heading>
      <ol className="om-series__list">
        {parts.map((part) => (
          <li key={part.href}>
            {part.href === current ? (
              <span aria-current="page">{part.title}</span>
            ) : (
              <a className="om-link" href={part.href}>
                {part.title}
              </a>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
