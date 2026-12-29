---
title: Typography
order: 4
---

# Typography

| Family            | Role                                       | Licence     |
| ----------------- | ------------------------------------------ | ----------- |
| **Fraunces**      | Editorial and display                      | SIL OFL 1.1 |
| **IBM Plex Sans** | Interface, navigation, body, documentation | SIL OFL 1.1 |
| **IBM Plex Mono** | Code, metrics, identifiers, tabular data   | SIL OFL 1.1 |

Self-hosted through `@lafronzt/core/fonts.css`; licences in `brand/licenses/`.

## Scale

Fluid between 360px and 1280px viewports. Sizes are tokens (`--om-font-size-*`), roles are tokens (`--om-type-h1-*`).

| Role     | Size (mobile → desktop)   | Face                                                                | Weight             | Leading |
| -------- | ------------------------- | ------------------------------------------------------------------- | ------------------ | ------- |
| Display  | 64 → 120px                | Fraunces                                                            | 500                | 1.0     |
| H1       | 40 → 64px                 | Fraunces (Editorial/Institutional), Plex Sans (Engineering 36–48px) | 500/600            | 1.1     |
| H2       | 32 → 48px                 | as above                                                            | 500/600            | 1.1     |
| H3–H6    | 26 → 18px                 | as above                                                            | 500–600            | 1.25    |
| Body     | 16px (Institutional 19px) | Plex Sans                                                           | 400                | 1.65    |
| Label    | 14px                      | Plex Sans                                                           | 500, +2% tracking  | 1.25    |
| Overline | 13px                      | Plex Sans, uppercase                                                | 600, +14% tracking | 1.25    |
| Metric   | 32 → 48px                 | Plex Mono                                                           | 500                | 1.0     |

## Fraunces settings

Optical sizing is automatic (`font-optical-sizing: auto`). We do not use the "wonk" or "soft" axes: the aim is crisp, architectural letterforms.

## Numerals

Use `font-variant-numeric: tabular-nums lining-nums` (class `.om-tabular`) wherever numbers are compared in columns. Metrics use Plex Mono.

## Readability and dyslexia

- Body text never below 16px; line length 45–75 characters (`--om-layout-measure-prose`).
- Left-aligned, ragged-right. No justification, no all-caps paragraphs, no long italic runs.
- Overlines (all caps) are limited to short labels.
- Plex Sans offers distinct letterforms for I/l/1 and b/d/p/q.
- `data-reading="comfortable"` on any ancestor raises line height, letter and word spacing for readers who benefit. Offer it as a user setting.
- Layouts must survive 200% zoom, and text-spacing overrides (WCAG 1.4.12) without clipping.

## Fallbacks

Fraunces → Iowan Old Style, Palatino, Georgia. Plex Sans → Helvetica Neue, Arial, system-ui. Plex Mono → ui-monospace, Menlo, Consolas. `font-display: swap`.
