---
title: Accessibility
order: 10
---

# Accessibility

Target: **WCAG 2.2 AA**, as a design constraint — not a claim of certification. Automated tests catch a subset of issues (only a portion of real-world issues); see `docs/ACCESSIBILITY-MANUAL-CHECKS.md` for the manual checks that must accompany every release.

## Built in

- Contrast verified programmatically for every declared pair in every theme × mode.
- Focus indicator: 2px solid ring, 2px offset, ≥3:1 on all surfaces; never removed.
- Targets: controls default to 44px (Engineering 32px, never below 24px).
- Links in running text are always underlined.
- Reduced motion: transitions and animation are neutralised via `prefers-reduced-motion`.
- Forced colours: focus uses `Highlight`; controls retain borders.
- Zoom/reflow: layouts use rem, intrinsic grids, and wrap at 320 CSS px.
- Comfortable reading mode (`data-reading="comfortable"`).
- Semantics first: native elements, then Radix primitives for complex widgets.

## Authors must

- Give every control an accessible name; every icon-only button a label.
- Use one `h1` per page and don't skip levels.
- Pair colour with text/shape for status.
- Provide captions for tables and labels for charts, with a data-table alternative.
- Test keyboard-only and with a screen reader.
