---
title: Iconography
order: 6
---

# Iconography

- **Library:** Lucide (ISC), 24px grid, 2px stroke, rounded joins — a neutral, architectural line that suits the system. `@lafronzt/icons` ships a curated set as SVG strings for non-React use.
- **Sizes:** 16, 20, 24, 32px (`--om-size-icon-*`). Stroke stays 2px (1.5px permitted at 32px).
- **Colour:** `currentColor`.
- **Decorative vs meaningful:** icons that sit beside text are `aria-hidden`. Icon-only controls need an accessible name (`IconButton` enforces `label`). Standalone meaningful icons use `role="img"` with a label.
- **Do not** mix icon sets, fill some icons and outline others, or use icons as ornament without meaning.
