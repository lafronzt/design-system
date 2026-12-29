# Releasing

**Nothing is published automatically from this repository's initial setup.** Publishing to npm under `@lafronzt` requires Tyler's explicit approval, an npm account with access to the scope, and a deliberate decision to enable the release workflow.

## Versioning

Packages are versioned together-ish via [Changesets](https://github.com/changesets/changesets) (conventional semver):

- **major** — token renames/removals, class renames, breaking component APIs
- **minor** — new tokens, components, variants
- **patch** — fixes, visual tweaks within a theme's intent

```bash
pnpm changeset            # describe the change per package
pnpm version-packages     # apply versions + changelogs (review the diff)
```

Keep `skills/orchestral-modernism/SKILL.md` `metadata.version` equal to the tokens package version (validated by `pnpm skill:validate`).

## Pre-release checklist

1. `pnpm ci` green; `pnpm test:e2e` green; manual checks in `docs/ACCESSIBILITY-MANUAL-CHECKS.md` completed.
2. `pnpm verify:packages` — builds, packs, and installs tarballs into the example consumer.
3. Review `npm pack --dry-run` output per package (no secrets, no source maps you don't want).

## Publishing (when approved)

1. Create the GitHub repo and an npm automation token (`NPM_TOKEN` repository secret). Enable provenance (`id-token: write`).
2. Enable `.github/workflows/release.yml` (it is guarded by `if: vars.RELEASE_ENABLED == 'true'`).
3. Merge the "Version Packages" PR created by the Changesets action; the workflow publishes.
