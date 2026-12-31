---
title: Composition
order: 8
---

# Composition

- **Grid:** 12 columns, 4px spacing base, content widths 48 / 72 / 90rem, prose measure 40rem.
- **Asymmetry:** align headings to the left column and let supporting content sit offset (e.g. 4/8 or 3/9 splits). Centre only for short, singular statements.
- **Scale contrast:** pair one very large element with small, quiet text. Avoid three equal-weight tiers.
- **Rules:** hairline rules separate; a 4px accent rule marks emphasis; a double rule closes a major section (ledger convention).
- **Ornament:** restrained and structural — rules, numerals, overlines. If removing an ornament changes no meaning _and_ no rhythm, remove it.
- **Surfaces:** one level of containment. Prefer rules and whitespace to nested cards.
- **Shadows and radii:** shadows only on overlays; radii 2/4/8px; pills only for avatars and status dots.
- **Motion:** 150–250ms, standard easing, opacity/transform only; always honour reduced motion.
- **Density:** Editorial 24–32px section gaps scale to 96px; Engineering control height 32px; Institutional 44px controls.

## Site chrome _(Proposed)_

- **Signature rule:** the header's top rule and the hero's short rule use the accent-rule width. The colour is the token `site.rule.color`, which defaults to **Oxblood** (the Editorial expression). La Fronz Red is available with the `--signature` modifier or by overriding the token. _Proposed_, awaiting Tyler's approval; follows the guide's "one dominant red per composition".
- **Header:** one compact row on every screen. Below `md`, once JavaScript has run, the links sit behind a labelled Menu toggle; without JavaScript every link stays visible.
- **Footer and print:** contact, profiles, one support link and copyright. The header, footer, hero actions and portrait are omitted in print.

## Print header and print layout _(Proposed)_

- `.om-print-header` (name, site URL, role, summary) opens a printed résumé. Its top rule is the print ink; `--om-print-accent` can tint it (for example La Fronz Red). Proposed.
- Skills and workflow bullets print as dot-separated text; dated entries print in one column with inline dates and no logos, for ATS parsers.

## Article header _(Proposed)_

Topic links under an article title are quiet (secondary colour, underlined) with no `#` or comma separators and at least 24px targets. The 24px gap below the header before the series box, and 32px before the body, are proposed.

## Mobile hero _(Proposed)_

Below the md breakpoint the hero actions stack full width and the portrait appears above the heading (visual order only; the DOM order is copy first). From md the portrait sits beside the copy, as before.
