---
name: orchestral-modernism
description: Build or review user interfaces, pages, documents and components in the Orchestral Modernism design system (@lafronzt) — Tyler La Fronz's shared visual language with Editorial, Engineering and Institutional themes. Use when creating or restyling UI, choosing a theme, consuming design tokens, composing @lafronzt/core CSS or @lafronzt/react components, building dashboards, portfolios or civic tools, or auditing for hard-coded colours, accessibility and brand consistency.
license: MIT
compatibility: Works offline. Needs Node 22+ only for the bundled audit script. Compatible with Codex and Claude Code (Agent Skills standard).
metadata:
  version: '0.4.6'
  author: Tyler La Fronz
  homepage: https://github.com/lafronzt/design-system
---

# Orchestral Modernism

_Expressive by nature. Engineered by design._ Maximalist in expression, modernist in structure, engineer in execution. Expression comes from composition and type, never clutter.

Everything you need is in this skill or in the installed `@lafronzt/*` packages. **Do not fetch remote design documentation.** Load a reference file only when its topic is relevant.

## Workflow

1. **Identify purpose and audience** → ask or infer: who uses it, how dense is the information, is it public/civic, personal, or technical?
2. **Pick the theme** (see table). One theme per page. If unsure, ask; default to Editorial for personal/marketing, Engineering for tools.
3. **Set the expression level** — the denser the information, the more restrained the interface (`references/visual-identity.md`).
4. **Consume tokens, never raw values.** Colours, spacing, type, radii, shadows, motion, z-index all come from `--om-*` custom properties (`assets/token-reference.md` lists them all).
5. **Reuse components** before writing new ones (`references/component-usage.md`). Check `@lafronzt/react` and the `.om-*` classes in `@lafronzt/core` first.
6. **Design new components consistently** if needed: semantic tokens only, states for hover/active/focus/disabled/invalid, keyboard behaviour, `data-theme`/`data-mode` tested, reduced-motion safe. Wrap Radix primitives for complex widgets; never hand-roll dialogs, menus, comboboxes, tabs.
7. **Build accessible, responsive output** (`references/accessibility.md`): semantic HTML first, visible focus, 24px minimum target (44px default), contrast from tokens, 320px reflow, reduced motion.
8. **Validate** — run `node <skill>/scripts/audit.mjs <dir>` (hard-coded values, missing alt/labels heuristics), then project lint/tests, then check light + dark and the chosen theme at mobile/tablet/desktop. Automated checks are not a WCAG conformance claim; list manual checks that remain.
9. **Document deviations** — if you must break a rule, add a comment `om-deviation: <reason>` at the site and list it in the PR/summary.
10. **Contribute back** — missing token, variant or component? Follow `references/contributing.md` instead of patching locally.

## Themes

| Theme         | `data-theme`    | Use for                                                          | Character                                                                                                                           |
| ------------- | --------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Editorial     | `editorial`     | tylerlafronz.com, portfolio, essays, résumé, talks               | Parchment + Carbon, Oxblood dominant accent, Plex Sans with Fraunces for h1/h2 and display, editorial lists and generous whitespace |
| Engineering   | `engineering`   | CloudyByte, GracefulInfra, dashboards, dev tools, technical docs | Petrol + Carbon, Plex Sans/Mono, restrained Brass, dense                                                                            |
| Institutional | `institutional` | NYC Affordability, civic tech, calculators, policy/research      | Heritage Olive + Parchment, authoritative serif headings, 16-18px body, accessible charts                                           |

Mode is independent and **light by default**: `data-mode="light|dark"`; `data-mode="system"` follows the OS (explicit opt-in). Omitting it means light. Set both on `<html>`; use `themeInitScript()` from `@lafronzt/themes` to avoid a flash.

## Minimal setup

For plain HTML, copy `fonts.css`, `fonts/` and `orchestral.css` from the installed core package’s `dist/` directory into your site’s public `vendor/om/` directory. Serve them under those URLs.

```html
<html lang="en" data-theme="engineering">
  <link rel="stylesheet" href="/vendor/om/fonts.css" />
  <link rel="stylesheet" href="/vendor/om/orchestral.css" />
</html>
```

React: `import '@lafronzt/core/fonts.css'; import '@lafronzt/core/orchestral.css'; import { Button } from '@lafronzt/react';`
Tailwind v4 (optional): also `@import "@lafronzt/tailwind/theme.css";` → `bg-surface-raised text-ink-primary`.

## Hard rules

- No hex/rgb/hsl, no raw px/rem for colour, spacing, radius, shadow or font-size in consuming code. Use tokens.
- Antique Brass is **decorative only** (rules, hairlines, small marks): never text, links or buttons. Use `--om-color-text-accent`.
- One dominant accent per theme (brand guide): La Fronz Red by default, Oxblood in Editorial, Midnight Petrol in Engineering, Heritage Olive in Institutional. La Fronz Red stays the signature (wordmark, identity marks). Oxblood also carries kickers, tints and one `.om-feature` per view. Light mode is the default.
- Fraunces is only for display, Editorial h1/h2, pull quotes and the wordmark. Everything functional is IBM Plex Sans. Saira Extra Condensed (`.om-wayfinding`) is optional, for short labels only. Article text uses `.om-prose` (16–18px, ~65 characters); article and project listings use `.om-editorial-list`, not card grids.
- Radii only 2/4/8px (`--om-radius-*`); no pill buttons; no nested cards; shadows only on overlays.
- Links in running text stay underlined. Status = icon + text, never colour alone.
- One `h1` per page; sentence case; verbs on buttons.
- Respect cascade layers: `om.reset, om.tokens, om.base, om.layout, om.components, om.utilities`. Consumer CSS outside layers wins — override with tokens, not `!important`.

## References (load on demand)

| File                               | When                                                      |
| ---------------------------------- | --------------------------------------------------------- |
| `references/visual-identity.md`    | Choosing expression level, composition, ornament, imagery |
| `references/typography.md`         | Type roles, scale, numerals, reading mode                 |
| `references/color.md`              | Semantic tokens, pairings, dark mode, brass rule          |
| `references/layout.md`             | Grid, containers, density, page shell, breakpoints        |
| `references/motion.md`             | Durations, easing, reduced motion                         |
| `references/accessibility.md`      | Requirements, testing, manual checklist                   |
| `references/content-design.md`     | Voice, microcopy, errors, civic plain language            |
| `references/data-visualization.md` | Charts, palettes, table alternatives                      |
| `references/component-usage.md`    | Component APIs, class names, do/don't                     |
| `references/contributing.md`       | Adding tokens/components, tests, changesets               |
| `assets/token-reference.md`        | Complete token list (generated)                           |
| `assets/agents-templates/`         | AGENTS.md snippets for consuming projects                 |
