# Changesets

Run `pnpm changeset` for any change to a publishable package. The six `@lafronzt/*` packages are versioned together (`fixed`), and the Agent Skill's `metadata.version` must match (`pnpm skill:validate`). Nothing is published from CI unless the owner enables it; see `docs/RELEASING.md`.
