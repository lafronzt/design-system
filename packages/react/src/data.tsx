import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Progress as RxProgress } from 'radix-ui';
import { cx } from './utils.js';

/* ---------- Table ---------- */
export interface TableProps extends ComponentPropsWithoutRef<'table'> {
  /** Required: names the table for assistive tech and sighted users alike. */
  caption: ReactNode;
  hover?: boolean;
  striped?: boolean;
  compact?: boolean;
  stickyHeader?: boolean;
  /** Visually hide the caption but keep it for screen readers. */
  hideCaption?: boolean;
  wrapLabel?: string;
}
/** Scroll region is focusable so keyboard users can pan wide tables. Use <th scope> and className="om-num" on numeric cells. */
export const Table = forwardRef<HTMLTableElement, TableProps>(
  (
    {
      caption,
      hover,
      striped,
      compact,
      stickyHeader,
      hideCaption,
      wrapLabel,
      className,
      children,
      ...p
    },
    ref,
  ) => {
    const captionId = useId();
    return (
      <div
        className="om-table-wrap"
        // Scrollable regions must be keyboard-focusable (axe: scrollable-region-focusable); role=region + name makes it a valid stop.
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        role="region"
        aria-label={wrapLabel}
        aria-labelledby={wrapLabel ? undefined : captionId}
      >
        <table
          ref={ref}
          className={cx(
            'om-table',
            hover && 'om-table--hover',
            striped && 'om-table--striped',
            compact && 'om-table--compact',
            stickyHeader && 'om-table--sticky',
            className,
          )}
          {...p}
        >
          <caption id={captionId} className={hideCaption ? 'om-visually-hidden' : undefined}>
            {caption}
          </caption>
          {children}
        </table>
      </div>
    );
  },
);
Table.displayName = 'Table';

/* ---------- Metric ---------- */
export interface MetricProps extends ComponentPropsWithoutRef<'div'> {
  label: ReactNode;
  value: ReactNode;
  unit?: ReactNode;
  /** Text description of change. Include the direction in words; the arrow is decoration. */
  delta?: ReactNode;
  trend?: 'up' | 'down' | 'flat';
  deltaTone?: 'success' | 'danger' | 'neutral';
}
export const Metric = ({
  label,
  value,
  unit,
  delta,
  trend = 'flat',
  deltaTone = trend === 'up' ? 'success' : trend === 'down' ? 'danger' : 'neutral',
  className,
  ...p
}: MetricProps) => (
  <div className={cx('om-stat', className)} {...p}>
    <p className="om-stat__label om-overline">{label}</p>
    <p className="om-stat__value om-metric">
      {value}
      {unit && <span className="om-stat__unit">{unit}</span>}
    </p>
    {delta && (
      <p className="om-stat__delta" data-trend={trend} data-tone={deltaTone}>
        <span aria-hidden="true">{trend === 'up' ? '▲ ' : trend === 'down' ? '▼ ' : ''}</span>
        {delta}
      </p>
    )}
  </div>
);

/* ---------- Progress ---------- */
export interface ProgressProps extends Omit<
  ComponentPropsWithoutRef<typeof RxProgress.Root>,
  'value'
> {
  /** 0 through max (100 by default); null/undefined renders indeterminate. */
  value?: number | null;
  label: string;
}
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(
  ({ value, max = 100, label, className, ...p }, ref) => {
    const limit = Number.isFinite(max) && max > 0 ? max : 100;
    const current =
      typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= limit
        ? value
        : null;
    return (
      <RxProgress.Root
        ref={ref}
        value={current}
        max={limit}
        aria-label={label}
        className={cx('om-progress', className)}
        {...p}
      >
        <RxProgress.Indicator
          className="om-progress__indicator"
          style={
            current === null
              ? undefined
              : { transform: `translateX(-${100 - (current / limit) * 100}%)` }
          }
        />
      </RxProgress.Root>
    );
  },
);
Progress.displayName = 'Progress';

/* ---------- Skeleton / Loading / Empty ---------- */
export const Skeleton = ({
  className,
  style,
  width,
  height,
  ...p
}: ComponentPropsWithoutRef<'span'> & {
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
}) => (
  <span
    aria-hidden="true"
    className={cx('om-skeleton', className)}
    style={{ width, height, ...style }}
    {...p}
  />
);

/** Announces progress politely. Pair skeletons with one of these so screen-reader users also learn that content is loading. */
export const LoadingState = ({
  children = 'Loading…',
  className,
  ...p
}: ComponentPropsWithoutRef<'div'>) => (
  <div role="status" className={cx('om-loading', className)} {...p}>
    <span className="om-spinner" aria-hidden="true" />
    <span>{children}</span>
  </div>
);

export interface EmptyStateProps extends Omit<ComponentPropsWithoutRef<'div'>, 'title'> {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  headingLevel?: 2 | 3 | 4;
}
export const EmptyState = ({
  icon,
  title,
  description,
  action,
  headingLevel = 3,
  className,
  ...p
}: EmptyStateProps) => {
  const H = `h${headingLevel}` as 'h3';
  return (
    <div className={cx('om-empty', className)} {...p}>
      {icon && (
        <span className="om-empty__icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <H className="om-empty__title">{title}</H>
      {description && <p className="om-empty__description">{description}</p>}
      {action}
    </div>
  );
};
