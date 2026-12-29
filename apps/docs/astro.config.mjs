import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// Static output → Cloudflare Workers static assets / Pages (see wrangler.jsonc, docs/DEPLOYMENT.md).
export default defineConfig({
  output: 'static',
  site: 'https://brand.lafronz.com',
  integrations: [react()],
  trailingSlash: 'never',
  build: { format: 'file' },
  markdown: { syntaxHighlight: false }, // plain, token-styled code blocks; no hard-coded highlighter colours
  devToolbar: { enabled: false },
});
