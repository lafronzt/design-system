# Typography

Families: **Fraunces** (display/editorial), **IBM Plex Sans** (UI/body), **IBM Plex Mono** (code/metrics/identifiers). Self-hosted via `@lafronzt/core/fonts.css` (SIL OFL 1.1).

## Role tokens (`--om-type-<role>-{family,size,weight,leading,tracking}`)

`display, h1–h6, body-lg, body, body-sm, label, caption, overline, code, metric`. Utility classes: `.om-display .om-h1…h6 .om-body-lg .om-body-sm .om-label .om-caption .om-overline .om-metric .om-tabular`. Plain `h1–h6`, `p`, `code`, `pre` are styled by the base layer.

## Scale (fluid 360→1280px)

2xs 12 · xs 13 · sm 14 · base 16 · lg 17→19 · prose 16→18 · xl 19→22 · 2xl 22→28 · 3xl 26→36 · 4xl 32→48 · 5xl 40→64 · 6xl 52→88 · 7xl 64→120 (px, mobile→desktop). Use `var(--om-font-size-*)`.

## Rules

- Body ≥16px, line length 45–75ch (`--om-layout-measure-prose`), left-aligned, never justified.
- Headings balance (`text-wrap: balance`); paragraphs `pretty`.
- Numbers in columns: `font-variant-numeric: tabular-nums lining-nums`.
- No long italic runs, no all-caps paragraphs; uppercase only for overlines/badges/table headers.
- Engineering theme swaps headings to Plex Sans 600 and reduces heading sizes; Institutional uses the 16–18px prose size for body.
- `data-reading="comfortable"` increases leading/letter/word spacing; expose it as a user setting for long-form content.
- Don't load additional families or weights; if a weight is missing, request it via contributing.

## Reading text and Fraunces (ADR-021)

- Fraunces is reserved: `.om-display`, Editorial h1/h2, Institutional h1, pull quotes, the wordmark. Navigation, body, forms, card and list titles and tables are IBM Plex Sans.
- Long-form text: wrap in `.om-prose` (React `<Prose>`): fluid 16–18px, line height 1.7, 24px paragraph gap, 36rem measure (about 60–75 characters), left-aligned. Do not justify.
- Display is 40→64px, one per page. H1 is 26→36px.
- Typeface alone does not address dyslexia; rely on spacing, measure, contrast and `data-reading="comfortable"`.
