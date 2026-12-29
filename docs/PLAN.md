# Implementation plan

Status key: ✅ done · 🟡 partial · ⬜ not started. Updated as work lands; see `docs/DECISIONS.md` for rationale.

## Phase 1 — Foundations ✅

Brand guidelines, repo foundation, DTCG tokens, themes, portable Agent Skill.

Acceptance:

- `pnpm tokens:build` emits CSS/JS/TS/JSON from `tokens/` only (generated files are git-ignored).
- `pnpm tokens:validate` passes schema, reference, layering and base light/dark parity checks.
- `pnpm tokens:contrast` verifies every declared pair in 3 themes × 2 modes against WCAG 2.2 AA.
- `skills/orchestral-modernism/SKILL.md` validates and installs to Codex and Claude Code paths.

## Phase 2 — Core styles, primitives, components ✅

Acceptance:

- `@lafronzt/core` CSS works in a plain HTML file (no JS, no React).
- `@lafronzt/react` wraps Radix primitives; every component consumes only `--om-*` custom properties.
- Component unit tests + axe checks pass in jsdom.

## Phase 3 — Documentation site and examples ✅

Acceptance:

- Astro static site builds, deploys via Cloudflare static assets config.
- Theme/mode switcher, copyable tokens, specimens, component pages, playground.
- Three working examples: portfolio, infrastructure dashboard, affordability calculator.

## Phase 4 — Quality, CI/CD, release 🟡 (workflows written, not yet run on GitHub)

Acceptance:

- ESLint, Prettier, Stylelint, tsc strict clean; hard-coded value rules active.
- Playwright: axe × themes × modes × viewports, keyboard, reduced motion, target size, visual regression.
- GitHub Actions workflows; Changesets configured; **nothing published or deployed**.

## Out of scope for this pass (explicit)

See `docs/LIMITATIONS.md`.
