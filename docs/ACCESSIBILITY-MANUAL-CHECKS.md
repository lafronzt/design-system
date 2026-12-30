# Manual accessibility checks

Automated tooling (axe-core, contrast validation, keyboard scripts) finds a subset of problems. **Passing it is not evidence of WCAG 2.2 conformance.** Before any release, and whenever a component's behaviour changes, a person must complete the checks below. Record the date, browser/AT versions and findings in the release PR.

## Keyboard (every page and component)

- [ ] Every interactive element reachable with Tab/Shift+Tab in a logical order; no traps.
- [ ] Focus indicator visible on every element, in all themes and both modes.
- [ ] Enter/Space activate buttons; Space toggles checkbox/switch; arrows move within radio groups, tabs, menus; Esc closes dialogs/menus/tooltips.
- [ ] Focus returns to the trigger after a dialog or menu closes; focus moves into new content (dialogs) deliberately.
- [ ] Skip link works and lands on `main`. At phone and tablet widths, PageShell navigation remains available and the sticky header keeps focused targets visible.
- [ ] In embedded themes, open each overlay and confirm its colors, focus order and Escape behavior within the intended scope.

## Screen readers (VoiceOver + NVDA or JAWS minimum)

- [ ] Landmarks and headings give a sensible outline.
- [ ] Controls announce name, role, state (expanded, selected, checked, invalid, busy).
- [ ] Errors are announced and associated with fields; status/alert messages are announced once.
- [ ] Tables announce caption, headers and sort state; charts expose a text alternative or data table.
- [ ] Icons are either hidden or named appropriately. A busy icon button keeps its accessible name.
- [ ] Progress announces the correct value and maximum, or indeterminate state. Calculator edits announce the short result and the dashboard range tab leads to the corresponding chart and full table.

## Visual and cognitive

- [ ] 200% zoom and 400% reflow (320 CSS px wide): no loss of content or functionality, no two-direction scrolling except data tables.
- [ ] Text-spacing override bookmarklet (WCAG 1.4.12): nothing clipped or overlapping.
- [ ] Windows High Contrast / forced-colors: controls, focus and boundaries remain visible.
- [ ] `prefers-reduced-motion: reduce`: no non-essential motion; nothing depends on animation.
- [ ] Colour is never the only indicator (status, charts, links, required, errors).
- [ ] Comfortable reading mode (`data-reading="comfortable"`) remains usable.
- [ ] Touch: targets comfortable on a phone; no hover-only functionality.
- [ ] Content: plain language, clear errors, consistent navigation, sensible link text.

## Editorial patterns

- [ ] With JavaScript off, the carousel remains a labelled, keyboard-scrollable region with all content reachable.
- [ ] With enhancement enabled, check native swipe, physical arrow keys and Previous/Next at both ends. Confirm focus stays visible on card links and the visible range is announced without moving focus.
- [ ] At 320 CSS px, carousel cards and filter labels stay within the page. Check selected, focus and disabled states in light and dark.
- [ ] Check that topics are announced as one radio group and optional tags as a separate group. Series navigation announces the current article and each destination.

## Documents and media

- [ ] Print the résumé and article at the intended page size. Select and copy the exported text, check page breaks around headings and dates, and confirm essential links and credits remain.
- [ ] PDFs/résumé exports are tagged, have title/language, reading order verified.
- [ ] Images have meaningful alt text or are marked decorative; video has captions.

## Reporting

Log failures as issues labelled `a11y` with WCAG criterion, environment, reproduction and severity.
