# Data visualization

Palettes (tokens): categorical 1–8, sequential 1–7 (olive, monotonic lightness, direction flips in dark mode), diverging 1–7 (oxblood ↔ info, neutral midpoint), plus `grid` and `axis`.

- Categorical ≥3:1 vs surface and ≥10 ΔE₂₀₀₀ apart — still add direct labels, marker shapes or dashes; ≤6 series where possible.
- Chart anatomy: finding-style title, subtitle (measure + unit), source + date, hairline gridlines, Plex Sans 13px labels, tabular numerals.
- Always provide: text summary, accessible name/description (`role="img"` + `aria-labelledby`/`aria-describedby` on SVG), and a data table alternative.
- Zero baseline for bars; consistent scales in small multiples; show uncertainty; no 3D; avoid dual axes.
- Read colours from CSS variables at runtime (`getComputedStyle`) or use `var(--om-color-dataviz-categorical-1)` in SVG `fill`/`stroke` so charts follow theme and mode automatically.
- Engineering: sparklines, small multiples, mono axes. Institutional: sparse, annotated, plain-language captions.
