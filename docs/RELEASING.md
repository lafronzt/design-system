# Releasing

**Nothing is published automatically from this repository's initial setup.** Publishing to npm under `@lafronzt` requires Tyler's explicit approval, an npm account with access to the scope, and a deliberate decision to enable the release workflow.

## Versioning

The six packages share one version via [Changesets](https://github.com/changesets/changesets) (conventional semver):

- **major** — token renames/removals, class renames, breaking component APIs
- **minor** — new tokens, components, variants
- **patch** — fixes, visual tweaks within a theme's intent

```bash
pnpm changeset            # describe the change per package
pnpm version-packages     # apply package versions, changelogs, and the skill version
```

`pnpm version-packages` also syncs the agent skill version with `@lafronzt/tokens`. Review the version commit before merging. The publish workflow uses the package versions in the selected commit and skips versions already in the registry.

## Pre-release checklist

1. `pnpm run ci` green; `pnpm test:e2e` green; manual checks in `docs/ACCESSIBILITY-MANUAL-CHECKS.md` completed.
2. `pnpm verify:packages` — builds, packs, and installs tarballs into the example consumer.
3. Review `npm pack --dry-run` output per package (no secrets, no source maps you don't want).

## Public release on GitHub Packages (opt-in)

`.github/workflows/publish-github.yml` publishes the six `@lafronzt/*` packages as **public** packages to the GitHub Packages npm registry and creates a GitHub Release with the tarballs attached. It never runs automatically.

1. Set the repository variable `PUBLISH_ENABLED=true`. The workflow uses its own `GITHUB_TOKEN`.
2. Bump versions (`pnpm changeset`, `pnpm version-packages`), merge, then dispatch the workflow from the Actions tab.
3. The workflow verifies that all six packages report public visibility before preparing the GitHub Release.

The runner sets `publishConfig.access=public`, passes `--access public` and targets the GitHub npm registry explicitly. Re-publishing an existing version is skipped by the registry. GitHub does not allow a public package to become private again, so treat every published version as permanently public.

The GitHub npm registry requires authentication to install, even for public packages. For anonymous installs use the separate npmjs workflow.

### Consuming the packages in another project

Create a classic personal access token with `read:packages` and add this to the consumer's `.npmrc` (do not commit the token):

```
@lafronzt:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

Then `pnpm add @lafronzt/react @lafronzt/core @lafronzt/themes`. In GitHub Actions of another repository, `GITHUB_TOKEN` can only read these packages if that repository is added under the package's _Manage Actions access_; otherwise use a PAT secret.

### Core CSS without a package manager

`pnpm build` also copies the core CSS and fonts to `apps/docs/public/om`, so the docs deploy serves `https://brand.lafronz.com/om/orchestral.css` and `/om/fonts.css`. This path is unversioned (always the latest deploy); use the package for production apps. Note that the site is public, so this CSS is public too.

## Publishing to npmjs (when approved)

1. Create the GitHub repo and an npm automation token (`NPM_TOKEN` repository secret). Enable provenance (`id-token: write`).
2. Enable `.github/workflows/release.yml` (it is guarded by `if: vars.RELEASE_ENABLED == 'true'`).
3. Merge the "Version Packages" PR created by the Changesets action. The release workflow requires quality, accessibility, and visual jobs for that same commit, then verifies the packed packages before publishing.
