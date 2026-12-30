import { useLayoutEffect, useId, useRef, useState } from 'react';

/** Small, dependency-free SVG charts. Colours come from tokens, so they follow theme and mode. */
export interface Series {
  name: string;
  values: number[];
  color: number /* categorical index 1-8 */;
  dash?: string;
}

const cat = (i: number) => `var(--om-color-dataviz-categorical-${i})`;
const P = { l: 44, r: 84, t: 16, b: 28 };

/** Measures the container so SVG text stays a constant pixel size instead of scaling with a viewBox. */
function useWidth(initial = 600) {
  const ref = useRef<HTMLElement>(null);
  const [w, setW] = useState(initial);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      if (e) setW(Math.max(280, Math.round(e.contentRect.width)));
    });
    ro.observe(el);
    setW(Math.max(280, Math.round(el.getBoundingClientRect().width || initial)));
    return () => ro.disconnect();
  }, [initial]);
  return [ref, w] as const;
}

export function Sparkline({
  values,
  label,
  color = 1,
}: {
  values: number[];
  label: string;
  color?: number;
}) {
  const w = 120;
  const h = 32;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * w},${h - 2 - ((v - min) / span) * (h - 4)}`)
    .join(' ');
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      height={h}
      preserveAspectRatio="none"
      style={{ maxInlineSize: 'calc(var(--om-space-32) + var(--om-space-8))' }}
    >
      <polyline
        points={pts}
        fill="none"
        stroke={cat(color)}
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LineChart({
  title,
  description,
  unit,
  series,
  xLabels,
}: {
  title: string;
  description: string;
  unit: string;
  series: Series[];
  xLabels: string[];
}) {
  const id = useId();
  const [ref, W] = useWidth();
  const H = 240;
  const all = series.flatMap((s) => s.values);
  const min = Math.min(...all);
  const max = Math.max(...all);
  const lo = Math.floor(min * 0.9);
  const hi = Math.ceil(max * 1.05);
  const x = (i: number, n: number) => P.l + (i / (n - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - (v - lo) / (hi - lo || 1)) * (H - P.t - P.b);
  const ticks = [0, 0.5, 1].map((t) => lo + t * (hi - lo));
  return (
    <figure style={{ margin: 0 }} ref={ref}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-labelledby={`${id}-t ${id}-d`}
        style={{
          display: 'block',
          inlineSize: '100%',
          fontFamily: 'var(--om-font-family-sans)',
          fontSize: 'var(--om-font-size-xs)',
        }}
      >
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{description}</desc>
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={P.l}
              x2={W - P.r}
              y1={y(t)}
              y2={y(t)}
              stroke="var(--om-color-dataviz-grid)"
              strokeWidth="1"
            />
            <text
              x={P.l - 6}
              y={y(t) + 4}
              textAnchor="end"
              fill="var(--om-color-dataviz-axis)"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {Math.round(t)}
            </text>
          </g>
        ))}
        {xLabels.map((l, i) =>
          i % Math.ceil(xLabels.length / 6) === 0 ? (
            <text
              key={l + i}
              x={x(i, xLabels.length)}
              y={H - 8}
              textAnchor="middle"
              fill="var(--om-color-dataviz-axis)"
            >
              {l}
            </text>
          ) : null,
        )}
        <text x={P.l} y={P.t - 4} fill="var(--om-color-dataviz-axis)">
          {unit}
        </text>
        {series.map((s) => (
          <g key={s.name}>
            <polyline
              fill="none"
              stroke={cat(s.color)}
              strokeWidth="2"
              strokeDasharray={s.dash}
              strokeLinejoin="round"
              points={s.values.map((v, i) => `${x(i, s.values.length)},${y(v)}`).join(' ')}
            />
            <text
              x={W - P.r + 6}
              y={y(s.values.at(-1)!) + 4}
              fill="var(--om-color-text-primary)"
              fontWeight="600"
            >
              {s.name}
            </text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

export interface Segment {
  name: string;
  value: number;
  color: number;
}
/** Horizontal stacked bar with direct labels beneath and a text description. */
export function StackedBar({
  segments,
  total,
  title,
  description,
  format,
}: {
  segments: Segment[];
  total: number;
  title: string;
  description: string;
  format: (n: number) => string;
}) {
  const id = useId();
  const [ref, W] = useWidth();
  return (
    <figure style={{ margin: 0 }} ref={ref}>
      <svg
        width={W}
        height={48}
        viewBox={`0 0 ${W} 48`}
        role="img"
        aria-labelledby={`${id}-t ${id}-d`}
        style={{ display: 'block' }}
      >
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{description}</desc>
        {segments
          .filter((s) => s.value > 0)
          .map((s, i, arr) => {
            const x = arr
              .slice(0, i)
              .reduce((sum, p) => sum + (Math.max(p.value, 0) / total) * W, 0);
            return (
              <rect
                key={s.name}
                x={x}
                y="0"
                width={Math.max((Math.max(s.value, 0) / total) * W - 2, 0)}
                height="48"
                fill={cat(s.color)}
              />
            );
          })}
      </svg>
      <figcaption className="om-cluster" style={{ marginBlockStart: 'var(--om-space-3)' }}>
        {segments.map((s) => (
          <span
            key={s.name}
            className="om-caption"
            style={{ display: 'inline-flex', gap: 'var(--om-space-2)', alignItems: 'center' }}
          >
            <span
              aria-hidden="true"
              style={{
                inlineSize: 'var(--om-space-3)',
                blockSize: 'var(--om-space-3)',
                background: cat(s.color),
                display: 'inline-block',
              }}
            />
            {s.name}: <strong className="om-tabular">{format(s.value)}</strong>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
