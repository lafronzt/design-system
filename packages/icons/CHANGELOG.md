# @lafronzt/icons

## 0.4.7

No changes in this release.

## 0.4.6

No changes in this release.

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

## 0.3.1

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes


### Patch Changes

- 4903936: Export resolved DTCG 2025.10 tokens for each family and mode, retain stylesheet imports in bundlers, and ship the upstream icon notices. Fix PageShell navigation reflow and improve React portal targeting, form semantics, scroll-region names and progress behavior.

## 0.1.0

### Initial release

- 481da7f: Initial pre-release of the Orchestral Modernism design system: DTCG tokens, three themes, core CSS, React components, icons and the Tailwind bridge.
- 481da7f: Add La Fronz Red (#740000) as the canonical primary brand colour and signature, with Oxblood as the editorial expression. New `color.brand.signature.*` / `color.brand.expression.*` tokens exist in every theme and mode; Badge gains `signature` and `expression` tones. The un-themed default primary moves from Oxblood to La Fronz Red; Editorial is unchanged.
