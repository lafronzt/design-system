# @lafronzt/tailwind

## 0.3.1

### Patch Changes

- 99cb80f: Align with the Orchestral Modernism Brand Guide v0.1.0: Oxblood is Editorial's dominant accent, prose and Institutional body are fluid 16-18px with a 36rem measure, transitions are 150-250ms, optional Saira Extra Condensed (`.om-wayfinding`), and a single-colour wordmark.

## 0.3.0

No changes in this release.

## 0.2.0

### Minor Changes

- f251ffd: Readability and visual-balance refinement. Light is now the default mode (omitting `data-mode` is light; `data-mode="system"` follows the OS). La Fronz Red is the primary in every theme; Oxblood is expression. Dark mode uses Carbon, not Walnut, and Brass is decorative only. Headings are IBM Plex Sans with Fraunces reserved for display and Editorial h1/h2. Display size is reduced. New `Prose`, `EditorialList` and `Feature` components.

### Patch Changes

- 4903936: Export resolved DTCG 2025.10 tokens for each family and mode, retain stylesheet imports in bundlers, and ship the upstream icon notices. Fix PageShell navigation reflow and improve React portal targeting, form semantics, scroll-region names and progress behavior.

## 0.1.0

### Initial release

- 481da7f: Initial pre-release of the Orchestral Modernism design system: DTCG tokens, three themes, core CSS, React components, icons and the Tailwind bridge.
- 481da7f: Add La Fronz Red (#740000) as the canonical primary brand colour and signature, with Oxblood as the editorial expression. New `color.brand.signature.*` / `color.brand.expression.*` tokens exist in every theme and mode; Badge gains `signature` and `expression` tones. The un-themed default primary moves from Oxblood to La Fronz Red; Editorial is unchanged.
