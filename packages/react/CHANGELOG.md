# @lafronzt/react

## 0.4.7

No changes in this release.

## 0.4.6

### Patch Changes

- 3fa4e06: Mobile hero (Proposed): below md, `.om-hero__actions` is a two-column grid (the first action spans both columns, the rest share the next row, a lone last action spans both so there is never an empty column, labels centred), and `.om-hero__portrait` is 128px (`--om-space-32`) above the copy by visual order only. Adds `.om-card--compact` (and `Card compact`): smaller padding and gap, no child margins. Layouts from md are unchanged.

## 0.4.5

No changes in this release.

## 0.4.4

No changes in this release.

## 0.4.3

No changes in this release.

## 0.4.2

No changes in this release.

## 0.4.1

### Patch Changes

- 574f493: Add `ArticleHeader` (`.om-article-header`: title, source link, labelled topic links and byline on the prose measure), `ArticleMeta` and `Series` React wrappers (Series renders nothing until two parts exist and defaults to an h2), a quiet `.om-tag-list--links` variant with at least 24px targets, and spacing between the header, series box and `.om-prose` body.

## 0.4.0

### Minor Changes

- ca39f90: Add content patterns: `DescriptionList` (`.om-dl`, stacked or side by side), `Card variant="link"` (`.om-card--link`), `EditorialList` compact and dated variants (single-column ATS print layout with inline dates, text-line organisation logos), `IconTile` and `Media`, `SkillGrid` and `CheckList` (print as dot-separated text), and `PrintHeader` (`.om-print-header` in `print.css`). `@lafronzt/icons` adds 14 more Lucide icons and an opt-in `@lafronzt/icons/brands` entry with 20 Font Awesome Free brand marks (CC BY 4.0, attribution required; notices ship in `notices-brands.txt`).
- 9595f57: Add site chrome: `SiteHeader` (with an optional `enhanceSiteHeader` narrow-screen toggle), `SiteFooter`, `Section`, `PageHeader`, `Hero`, `EntryCard` (an extension of Card, usable as a carousel slide), `TagList` and `LinkList` (icon-only, inline and tile variants, rel="me" preserved), with core CSS (`.om-site-header`, `.om-site-footer`, `.om-section`, `.om-page-header`, `.om-hero`, `.om-entry-card`, `.om-tag-list`, `.om-link-list`), `site.*` component tokens and a static HTML example. The signature rule defaults to Oxblood (Proposed) and can be switched to La Fronz Red.

## 0.3.1

### Patch Changes

- 99cb80f: Align with the Orchestral Modernism Brand Guide v0.1.0: Oxblood is Editorial's dominant accent, prose and Institutional body are fluid 16-18px with a 36rem measure, transitions are 150-250ms, optional Saira Extra Condensed (`.om-wayfinding`), and a single-colour wordmark.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- 4903936: Export resolved DTCG 2025.10 tokens for each family and mode, retain stylesheet imports in bundlers, and ship the upstream icon notices. Fix PageShell navigation reflow and improve React portal targeting, form semantics, scroll-region names and progress behavior.
- f251ffd: Readability and visual-balance refinement. Light is now the default mode (omitting `data-mode` is light; `data-mode="system"` follows the OS). La Fronz Red is the primary in every theme; Oxblood is expression. Dark mode uses Carbon, not Walnut, and Brass is decorative only. Headings are IBM Plex Sans with Fraunces reserved for display and Editorial h1/h2. Display size is reduced. New `Prose`, `EditorialList` and `Feature` components.

## 0.1.0

### Initial release

- 481da7f: Initial pre-release of the Orchestral Modernism design system: DTCG tokens, three themes, core CSS, React components, icons and the Tailwind bridge.
- 481da7f: Add La Fronz Red (#740000) as the canonical primary brand colour and signature, with Oxblood as the editorial expression. New `color.brand.signature.*` / `color.brand.expression.*` tokens exist in every theme and mode; Badge gains `signature` and `expression` tones. The un-themed default primary moves from Oxblood to La Fronz Red; Editorial is unchanged.
