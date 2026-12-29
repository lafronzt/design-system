# Contributing improvements back

When a needed token/variant/component is missing, don't fork locally. In the `design-system` repo:

1. Edit **sources**, never generated output: tokens in `tokens/**/*.json` (DTCG), CSS in `packages/core/src/`, React in `packages/react/src/`, docs in `apps/docs/`, brand in `brand/`.
2. New colour pair? add to `tokens/contrast-pairs.json`.
3. Run `pnpm validate && pnpm lint && pnpm build && pnpm test` (and `pnpm test:e2e` for visual changes; update snapshots deliberately).
4. Document the API and a11y/keyboard notes on the component's docs page.
5. Add a changeset: `pnpm changeset` (patch/minor/major per semver; token renames are breaking).
6. Update `skills/orchestral-modernism` references if rules or APIs changed, and regenerate `assets/token-reference.md` (`pnpm skill:reference`).
7. Open a PR describing the need, the alternatives considered, and any `om-deviation` it replaces.

In consuming apps: record the gap in an issue or PR description and use an `om-deviation:` comment until the upstream change lands.
