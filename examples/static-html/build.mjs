// Copies the published files of @lafronzt/core next to index.html, exactly what a consumer would deploy.
import { cpSync, mkdirSync, rmSync, copyFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const core = dirname(require.resolve('@lafronzt/core/package.json'));
rmSync('dist', { recursive: true, force: true });
mkdirSync('dist', { recursive: true });
cpSync(resolve(core, 'dist'), 'dist/om', { recursive: true });
for (const example of [
  'index.html',
  'editorial-patterns.html',
  'site-chrome.html',
  'site-content.html',
  'article.html',
  'hero-mobile.html',
])
  copyFileSync(example, resolve('dist', example));
copyFileSync(
  resolve('../../reviews/evidence/infrastructure-desktop-dark.jpg'),
  resolve('dist', 'dashboard-study.jpg'),
);
console.log('static-html → dist/');
