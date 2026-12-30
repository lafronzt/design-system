---
title: Typography
order: 4
---

# Typography

| Family                                 | Role                                                                       | Licence     |
| -------------------------------------- | -------------------------------------------------------------------------- | ----------- |
| **Fraunces**                           | Editorial and display                                                      | SIL OFL 1.1 |
| **IBM Plex Sans**                      | Interface, navigation, body, documentation                                 | SIL OFL 1.1 |
| **IBM Plex Mono**                      | Code, metrics, identifiers, tabular data                                   | SIL OFL 1.1 |
| **Saira Extra Condensed** _(optional)_ | Short section labels, selected navigation and wayfinding; never long prose | SIL OFL 1.1 |

Self-hosted through `@lafronzt/core/fonts.css`; licences in `brand/licenses/`.

## Scale

Fluid between 360px and 1280px viewports. Sizes are tokens (`--om-font-size-*`), roles are tokens (`--om-type-h1-*`).

| Role                    | Size (mobile → desktop)      | Face                                                           | Weight  | Leading |
| ----------------------- | ---------------------------- | -------------------------------------------------------------- | ------- | ------- |
| Display                 | 40 → 64px                    | Fraunces (a brand moment: one per page)                        | 500     | 1.0     |
| H1                      | 26 → 36px                    | Plex Sans 600; **Fraunces 500 in Editorial and Institutional** | 500/600 | 1.1     |
| H2                      | 22 → 28px                    | Plex Sans 600; **Fraunces 500 in Editorial only**              | 500/600 | 1.1     |
| H3                      | 19 → 22px                    | Plex Sans                                                      | 600     | 1.25    |
| H4–H6                   | 17 → 14px                    | Plex Sans                                                      | 600     | 1.25    |
| Body                    | 16px (Institutional 16–18px) | Plex Sans                                                      | 400     | 1.65    |
| **Prose**               | 16 → 18px                    | Plex Sans (`.om-prose`, long-form articles)                    | 400     | 1.7     |
| Label                   | 14px                         | Plex Sans                                                      | 500     | 1.25    |
| Overline                | 13px                         | Plex Sans, uppercase                                           | 600     | 1.25    |
| Wayfinding _(optional)_ | 16px                         | Saira Extra Condensed, short labels only (`.om-wayfinding`)    | 500     | 1.25    |
| Metric                  | 32 → 48px                    | Plex Mono                                                      | 500     | 1.0     |

Engineering is compact: H1 22 → 28px, H2 19 → 22px, sans throughout.

**Fraunces is reserved** for meaningful editorial headings (Editorial H1/H2, Institutional H1), the display role, pull quotes and the wordmark. Navigation, body, forms, card and list titles, tables and every other functional element use IBM Plex Sans. See ADR-021.

## Fraunces settings

Optical sizing is automatic (`font-optical-sizing: auto`). We do not use the "wonk" or "soft" axes: the aim is crisp, architectural letterforms.

## Numerals

Use `font-variant-numeric: tabular-nums lining-nums` (class `.om-tabular`) wherever numbers are compared in columns. Metrics use Plex Mono.

## Readability and cognitive accessibility

- UI body text never below 16px. Long-form articles use `.om-prose`: 16 → 18px, line height 1.7, paragraph gap 24px, and a 36rem measure (about 60–75 characters per line, `--om-layout-measure-prose`).
- Left-aligned, ragged-right. No justification, no all-caps paragraphs, no long italic runs.
- Overlines (all caps) are limited to short labels.
- Plex Sans offers distinct letterforms for I/l/1 and b/d/p/q. No typeface alone addresses dyslexia: the benefit comes from spacing, measure, contrast, plain language and user control.
- `data-reading="comfortable"` on any ancestor raises line height, letter and word spacing for readers who benefit. Offer it as a user setting.
- Layouts must survive 200% zoom, and text-spacing overrides (WCAG 1.4.12) without clipping.

## Fallbacks

Fraunces → Iowan Old Style, Palatino, Georgia. Plex Sans → Helvetica Neue, Arial, system-ui. Plex Mono → ui-monospace, Menlo, Consolas. `font-display: swap`.
