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

## Private release on GitHub Packages (opt-in)

`.github/workflows/publish-github.yml` publishes the six `@lafronzt/*` packages to this repository's **private** GitHub Packages npm registry and creates a GitHub Release with the tarballs attached. It never runs automatically.

1. Set the repository variable `PUBLISH_ENABLED=true`. No secrets are needed: the workflow's `GITHUB_TOKEN` can publish packages for this repository.
2. Bump versions (`pnpm changeset`, `pnpm version-packages`), merge, then run the workflow from the Actions tab.
3. After the first publish, open each package under the repository's Packages and confirm it is linked to this repository and private. The workflow's final check fails if a package reports as public.

The workflow passes `--access restricted`, so it overrides `publishConfig.access: public` (kept for a later npmjs release). Re-publishing an existing version is skipped by the registry.

### Consuming private packages in another project

Create a classic personal access token with `read:packages` and add this to the consumer's `.npmrc` (do not commit the token):

```
@lafronzt:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Then `pnpm add @lafronzt/react @lafronzt/core @lafronzt/themes`. In GitHub Actions of another repository, `GITHUB_TOKEN` can only read these packages if that repository is added under the package's _Manage Actions access_; otherwise use a PAT secret.

Not yet verified end to end: the workflow has not been run, and GitHub's package visibility behaviour for a first publish from a private repository should be checked in the package settings.

### Core CSS without a package manager

`pnpm build` also copies the core CSS and fonts to `apps/docs/public/om`, so the docs deploy serves `https://brand.lafronz.com/om/orchestral.css` and `/om/fonts.css`. This path is unversioned (always the latest deploy); use the package for production apps. Note that the site is public, so this CSS is public too.

## Publishing to npmjs (when approved)

1. Create the GitHub repo and an npm automation token (`NPM_TOKEN` repository secret). Enable provenance (`id-token: write`).
2. Enable `.github/workflows/release.yml` (it is guarded by `if: vars.RELEASE_ENABLED == 'true'`).
3. Merge the "Version Packages" PR created by the Changesets action. The release workflow requires quality, accessibility, and visual jobs for that same commit, then verifies the packed packages before publishing.
