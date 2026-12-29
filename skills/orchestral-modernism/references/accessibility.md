# Accessibility

Target WCAG 2.2 AA as a design constraint. Never claim conformance from automated tests alone.

## Build checklist

- Semantic HTML first (`button`, `a`, `nav`, `main`, `table`, `label`). ARIA only to fill gaps; Radix handles widget patterns.
- Every control has an accessible name; icon-only → `IconButton label`.
- Landmarks: one `main`, labelled `nav`s, skip link (`PageShell` provides).
- Headings: one `h1`, no skipped levels (`CardTitle as="h2"`, etc.).
- Forms: visible `label`, hint + error via `aria-describedby`, `aria-invalid`, error text with icon (use `FormField`). Don't rely on placeholder. Use `autocomplete`.
- Focus: never remove outline; visible ring is `--om-color-focus-ring` 2px. Keep logical order; manage focus when content appears (dialogs return focus to trigger).
- Targets ≥24px (default 44px; Engineering 32px).
- Colour: use verified token pairs; status not by colour alone; links underlined.
- Zoom/reflow: usable at 200% and 320px; no clipped text with text-spacing overrides.
- Motion: reduced-motion honoured; no flashing >3/s.
- Tables: `caption`, `th scope`, numeric alignment; wide tables in a focusable scroll region (`Table`).
- Charts: text summary + data table alternative; direct labels.
- Dialogs/menus/tooltips/tabs: use the provided Radix wrappers. Tooltips are supplementary only.

## Testing

1. `pnpm test` (jsdom + axe) and `pnpm test:e2e` (axe across themes × modes × viewports) in the design-system repo; in apps run axe via Playwright.
2. Keyboard-only pass: Tab/Shift+Tab, Enter/Space, Esc, arrows in tabs/menus.
3. Screen reader spot-check (VoiceOver + one of NVDA/JAWS).
4. 200% zoom, 320px width, forced-colors, reduced-motion, high contrast.
5. Record what remains manual in your summary.
