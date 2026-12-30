# AGENTS.md — Orchestral Modernism design system

Canonical instructions for AI coding agents working **in this repository**. `CLAUDE.md` imports this file; do not duplicate content there. For agents working in _consuming_ projects, see `skills/orchestral-modernism/` and its `assets/agents-templates/`.

## What this repo is

A framework-independent design system for Tyler La Fronz (`@lafronzt` namespace): DTCG tokens → generated CSS/JS/TS/JSON; core CSS (cascade layers); React wrappers (Radix); Astro docs site; portable Agent Skill. Tagline: _Expressive by nature. Engineered by design._

## Source of truth (edit these, never generated output)

| Concern               | Edit                                                                         | Generated (never edit, git-ignored)                                                |
| --------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Tokens                | `tokens/**/*.json` (DTCG)                                                    | `packages/tokens/dist`, `packages/themes/dist/css`                                 |
| Colour ramps          | `scripts/generate-ramps.mjs` → `tokens/primitive/color.json` (anchors exact) | —                                                                                  |
| Contrast requirements | `tokens/contrast-pairs.json`                                                 | `packages/tokens/dist/json/contrast-report.json`                                   |
| Core CSS              | `packages/core/src/**`                                                       | `packages/core/dist`                                                               |
| React                 | `packages/react/src/**`                                                      | `packages/react/dist`                                                              |
| Brand                 | `brand/*.md`                                                                 | rendered by `apps/docs`                                                            |
| Skill                 | `skills/orchestral-modernism/**`                                             | `assets/token-reference.md` (via `pnpm skill:reference`, committed, checked in CI) |

## Commands

```bash
pnpm install
pnpm validate        # token schema/refs/layering, WCAG contrast, skill + reference drift
pnpm build           # tokens → core → icons → tailwind → packages → docs
pnpm lint            # eslint + stylelint (hard-coded value rules)
pnpm typecheck && pnpm test
pnpm test:e2e        # Playwright: axe × themes × modes × viewports, keyboard, visual regression
pnpm dev             # docs site
pnpm changeset       # required for any publishable change
```

Run `pnpm validate && pnpm lint && pnpm build && pnpm typecheck && pnpm test` before declaring work complete.

## Rules

1. **No hard-coded visual values** in component CSS/TSX: only `--om-*` tokens. Primitives may hold raw values; semantic/theme/component layers must reference tokens (validated).
2. Components read **semantic/component** tokens, never primitives. Themes override semantic tokens only; never duplicate component code per theme.
3. New colour pairing ⇒ add to `tokens/contrast-pairs.json` and pass `pnpm tokens:contrast`. Antique Brass is never small text on light surfaces. La Fronz Red (signature) and Oxblood (expression) are never used against each other; the contrast manifest asserts it.
4. Core must not depend on React. React components wrap Radix for complex behaviour; don't hand-roll dialogs/menus/tabs.
5. Accessibility is a requirement, not a feature: names, focus, keyboard, targets ≥24px, reduced motion. Don't claim WCAG conformance from automated tests; update `docs/ACCESSIBILITY-MANUAL-CHECKS.md` when behaviour changes.
6. Radii 2/4/8px; 4px spacing grid; no pills, nested cards, glass, gratuitous gradients or shadows.
   Light mode is the default (`data-mode="system"` is opt-in). Antique Brass is decorative only. Fraunces is for display and Editorial h1/h2; everything functional is IBM Plex Sans. Use `.om-prose` for articles and `.om-editorial-list` for listings, not card grids (ADR-021).
7. Keep dependencies minimal; record non-trivial decisions in `docs/DECISIONS.md` and limits in `docs/LIMITATIONS.md`.
8. Branding choices are **provisional** until Tyler approves; mark new ones _Proposed_ in `brand/`.
9. **Never** publish packages, create remote repos, deploy, or use credentials without explicit approval. Do not commit unless asked.
10. Don't overwrite a user's existing skills or AGENTS.md without confirmation (the installer enforces this).

## Conventions

- ESM everywhere; TypeScript `strict`; prettier (`pnpm format`); TS pinned to 6.0.x until `typescript-eslint` supports 7 (ADR-008).
- CSS: BEM-ish `.om-block__element--modifier`, inside the right `@layer`, logical properties (`inline`/`block`), `:where()` for low-specificity base rules.
- Breakpoints in CSS use `@media (--om-bp-md)` placeholders inlined at build.
- Commit messages: conventional commits (`feat(core): …`).
