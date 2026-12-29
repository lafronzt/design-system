# Contributing

Thanks for improving Orchestral Modernism. This is a personal design system with open-source-ready tooling; contributions should preserve its character: expressive composition, modernist structure, engineering rigour.

## Setup

```bash
corepack enable          # or install pnpm 12
pnpm install
pnpm build:packages      # tokens → core CSS → icons → tailwind → packages
pnpm dev                 # docs site at http://localhost:4321
```

Requires Node ≥ 22.23 (`.nvmrc` pins 24).

## Where to change things

| You want to…             | Edit                                                            |
| ------------------------ | --------------------------------------------------------------- |
| Add or change a token    | `tokens/**/*.json` (DTCG). Then `pnpm validate`.                |
| Change a colour pairing  | also `tokens/contrast-pairs.json`                               |
| Style a component        | `packages/core/src/components/*.css` (tokens only)              |
| Change a React component | `packages/react/src/*.tsx` + its test                           |
| Document it              | `apps/docs/src/data/components.tsx` and brand pages in `brand/` |
| Teach agents             | `skills/orchestral-modernism/` (then `pnpm skill:reference`)    |

Never edit `dist/` output. Generated token files are git-ignored by design.

## Quality gate

```bash
pnpm validate && pnpm lint && pnpm build && pnpm typecheck && pnpm test
pnpm test:e2e          # Playwright + axe + visual regression
```

- **No hard-coded visual values** in component CSS/TSX (Stylelint/ESLint enforce it). Primitive token files are the only place raw values live.
- Add a **test** for behaviour, and an **axe** check for new UI.
- Visual changes: review diffs, then `pnpm test:e2e:update` deliberately and commit snapshots with an explanation.
- Document accessibility behaviour (keyboard map, roles) on the component page. Automated tests do not prove WCAG conformance — update `docs/ACCESSIBILITY-MANUAL-CHECKS.md` if manual steps change.

## Pull requests

1. Conventional commit titles: `feat(react): add Combobox`, `fix(tokens): …`, `docs(brand): …`.
2. Add a changeset: `pnpm changeset` (token renames/removals are **major**).
3. Explain the need, alternatives considered, and any trade-offs. Record architectural decisions in `docs/DECISIONS.md`.
4. Branding changes are _proposals_ until Tyler approves.

## Principles to check your work against

Orchestral maximalism · Swiss precision · Heritage modernism · Metropolitan sophistication · Functional honesty · Timelessness · Accessibility · Progressive expression. If a change adds ornament without meaning or density outside Engineering, reconsider.

## Conduct

Be kind, specific, and constructive.
