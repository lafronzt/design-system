# Orchestral Modernism

> Expressive by nature. Engineered by design.

A framework-independent design system by Tyler La Fronz (`@lafronzt`): **DTCG tokens → CSS / JS / TS / JSON**, cascade-layered core CSS, React components on Radix, three themes (Editorial, Engineering, Institutional) in light and dark, an Astro documentation site, and a portable **Agent Skill** so AI coding agents build with it correctly.

_Maximalist in expression. Modernist in structure. Engineer in execution._

> **Status: pre-release (0.1.0).** Nothing is published to npm, no remote repository exists yet, and every branding decision is **provisional until approved**. See [`docs/LIMITATIONS.md`](docs/LIMITATIONS.md).

## Quick start

```bash
pnpm install
pnpm build
pnpm dev          # docs site
```

Run `pnpm validate && pnpm lint && pnpm build && pnpm typecheck && pnpm test` before declaring work complete; `pnpm test:e2e` runs Playwright (axe × themes × modes × viewports, keyboard, reflow, reduced motion, visual regression).

## What is in the box

| Path                                                                   | What                                                                                           |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `tokens/`                                                              | DTCG source of truth: primitive → semantic → component; three themes                           |
| `packages/tokens` · `themes` · `core` · `icons` · `react` · `tailwind` | Publishable packages (`@lafronzt/*`, versioned together)                                       |
| `apps/docs`                                                            | Astro documentation site and flagship demo, with three working example apps                    |
| `examples/`                                                            | Plain-HTML and Vite + React consumers                                                          |
| `skills/orchestral-modernism`                                          | Agent Skill for Claude Code and Codex, with offline token reference and an auditor             |
| `brand/`                                                               | Brand guidelines (provisional) and font licences                                               |
| `docs/`                                                                | Plan, decisions (ADRs), limitations, manual accessibility checks, release and deployment notes |

## Using it

```html
<link rel="stylesheet" href="orchestral.css" />
<html lang="en" data-theme="editorial" data-mode="light">
  <button class="om-button om-button--primary">Get started</button>
</html>
```

```tsx
import { Button } from '@lafronzt/react';
```

## For AI agents

Install the skill for Claude Code or Codex (never overwrites without confirmation):

```bash
pnpm skill:install install --agent claude --scope project --project-dir ../my-app
```

Agents working _in this repository_ should read [`AGENTS.md`](AGENTS.md).

## Accessibility

Accessibility is a requirement here, but automated tests do not prove WCAG conformance. Axe, contrast and keyboard checks run in CI; the checks that need a human (screen readers, zoom, voice control, cognitive review) are listed in [`docs/ACCESSIBILITY-MANUAL-CHECKS.md`](docs/ACCESSIBILITY-MANUAL-CHECKS.md) and have not all been performed.

## Licence

Code: MIT. Fonts: SIL OFL 1.1 (`brand/licenses/`). Icons: Lucide (ISC). The Orchestral Modernism name, wordmark and brand marks are reserved; see [`LICENSE`](LICENSE).
