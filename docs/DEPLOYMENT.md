# Deploying the documentation site

**Not deployed by this repository's setup.** Deployment needs a Cloudflare account and explicit approval.

**Target domain: `https://brand.lafronz.com`.** `astro.config.mjs` sets `site` to it (used for canonical URLs) and `wrangler.jsonc` declares it as a Workers custom domain.

### Before the first deploy

1. `lafronz.com` must be an active zone in the Cloudflare account you deploy from. `wrangler deploy` then creates the `brand` DNS record and TLS certificate itself; an existing conflicting `brand` DNS record will make the deploy fail, so remove it first.
2. Brand content is **provisional** until approved (`brand/README.md`). Decide whether the public site should be indexed; no `robots.txt` or `noindex` is set.
3. Run `pnpm validate && pnpm build && pnpm test:e2e` and review the visual baselines.
4. Authenticate with `wrangler login`, or `CLOUDFLARE_API_TOKEN` scoped to _Workers Scripts: Edit_ and _Zone → DNS: Edit_ for this zone only.

After deploy, check `https://brand.lafronz.com/` and `/color` (extensionless URLs resolve to the built `.html` files) and that the old `*.workers.dev` URL's pages declare the canonical above.

The site is static (`apps/docs/dist`) and ships with `apps/docs/wrangler.jsonc` configured for **Workers static assets**; Cloudflare Pages also works by pointing at the same output directory.

## From GitHub Actions (`.github/workflows/deploy.yml`)

Follows Cloudflare's [GitHub Actions guide](https://developers.cloudflare.com/workers/ci-cd/external-cicd/github-actions/) using `cloudflare/wrangler-action@v4`. It is **manual and off by default**: it only runs from the Actions tab (`workflow_dispatch`), and only if `DEPLOY_ENABLED` is `true`.

1. Create an API token (dashboard → _Manage account_ → _Account API tokens_ → _Create token_ → start from the **Edit Cloudflare Workers** template). Scope it to this account and to the `lafronz.com` zone only. Cloudflare's docs do not list the exact permissions a _custom domain_ needs; if the first deploy fails with a permission error, the message names the missing one (likely DNS edit on the zone).
2. Repository **secrets**: `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`.
3. Repository **variable**: `DEPLOY_ENABLED` = `true`.
4. Recommended: _Settings → Environments → production → Required reviewers_, so every deploy needs a click.
5. _Actions → Deploy docs to Cloudflare → Run workflow_.

The workflow checks out with a manual `git fetch` because this repository uses the SHA-256 object format, which `actions/checkout` cannot read. It runs `pnpm validate && pnpm build` before deploying.

Cloudflare's Git integration (dashboard-driven builds) is the alternative; it does not need these secrets but needs its own SHA-256 compatibility check and a build command of `pnpm install && pnpm build` with root directory `apps/docs`.

## Workers static assets (manual, recommended for the first deploy)

```bash
pnpm build
cd apps/docs
pnpm dlx wrangler@latest deploy      # after `wrangler login` (or CLOUDFLARE_API_TOKEN)
```

## Pages

- Build command: `pnpm install && pnpm build`
- Output directory: `apps/docs/dist`
- Environment: Node 24

`public/_headers` sets security and cache headers (applies to both). Set `site` in `astro.config.mjs` to the real origin once chosen.

## Preview locally

```bash
pnpm build && pnpm --filter @lafronzt/docs preview
```
