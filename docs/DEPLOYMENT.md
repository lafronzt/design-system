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

## Workers static assets (recommended)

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
