// Packs every publishable package, checks that all `exports` targets exist in the tarball,
// then installs the tarballs into a clean temp project and exercises them (SSR render + token import).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PKGS = ['tokens', 'themes', 'core', 'icons', 'react', 'tailwind'];
const tmp = mkdtempSync(join(tmpdir(), 'om-pack-'));
const errors = [];
const sh = (cmd, args, cwd) =>
  execFileSync(cmd, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

const tarballs = {};
for (const p of PKGS) {
  const dir = join(ROOT, 'packages', p);
  const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  if (manifest.private) {
    errors.push(`${p} is private`);
    continue;
  }
  sh('pnpm', ['pack', '--pack-destination', tmp], dir);
  const file = readdirSync(tmp).find((f) => f.startsWith(`lafronzt-${p}-`));
  tarballs[p] = join(tmp, file);
  const files = sh('tar', ['-tzf', tarballs[p]])
    .split('\n')
    .filter(Boolean)
    .map((f) => f.replace(/^package\//, ''));
  const leaves = [];
  const walk = (v) =>
    typeof v === 'string' ? leaves.push(v) : v && Object.values(v).forEach(walk);
  walk(manifest.exports);
  for (const leaf of leaves) {
    const rel = leaf.replace(/^\.\//, '');
    const esc = (x) => x.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    const ok = rel.includes('*')
      ? files.some((f) => new RegExp(`^${rel.split('*').map(esc).join('.*')}$`).test(f))
      : files.includes(rel);
    if (!ok) errors.push(`@lafronzt/${p}: exports target ${leaf} missing from tarball`);
  }
  if (files.some((f) => /(^|\/)(\.env|node_modules)/.test(f)))
    errors.push(`@lafronzt/${p}: tarball contains forbidden files`);
  if (!manifest.license) errors.push(`@lafronzt/${p}: license missing`);
  console.log(`  packed @lafronzt/${p}@${manifest.version} (${files.length} files)`);
}
if (errors.length) {
  console.error('✗ ' + errors.join('\n✗ '));
  process.exit(1);
}

// Clean consumer project
const app = join(tmp, 'consumer');
mkdirSync(app);
const overrides = Object.fromEntries(
  Object.entries(tarballs).map(([p, f]) => [`@lafronzt/${p}`, `file:${f}`]),
);
writeFileSync(
  join(app, 'package.json'),
  JSON.stringify(
    {
      name: 'consumer',
      private: true,
      type: 'module',
      dependencies: { ...overrides, react: '^19.3.1', 'react-dom': '^19.3.1' },
    },
    null,
    2,
  ),
);
writeFileSync(
  join(app, 'check.mjs'),
  `
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Button, Alert } from '@lafronzt/react';
import { cssVar, tokens } from '@lafronzt/tokens';
import { themeInitScript, THEMES } from '@lafronzt/themes';
import { icon } from '@lafronzt/icons';
import { enhanceCarousel } from '@lafronzt/core/carousel';
import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const html = renderToString(h('div', null, h(Button, { variant: 'secondary' }, 'Hi'), h(Alert, { tone: 'danger', title: 'T' }, 'x')));
if (!html.includes('om-button--secondary') || !html.includes('role="alert"')) throw new Error('react SSR failed: ' + html);
if (cssVar('color.surface.page') !== 'var(--om-color-surface-page)') throw new Error('tokens failed');
if (tokens.primitive.brand.oxblood.toUpperCase() !== '#681F2D') throw new Error('brand value drift');
if (tokens.primitive.brand['la-fronz-red'].toUpperCase() !== '#740000') throw new Error('La Fronz Red drift');
if (THEMES.length !== 3 || !themeInitScript().includes('om-preference')) throw new Error('themes failed');
if (typeof enhanceCarousel !== 'function') throw new Error('carousel export missing');
if (!icon('check').includes('<svg')) throw new Error('icons failed');
const notices = readFileSync(require.resolve('@lafronzt/icons/notices.txt'), 'utf8');
if (!notices.includes('Lucide') || !notices.includes('Cole Bemis')) throw new Error('missing icon notices');
const interchange = JSON.parse(readFileSync(require.resolve('@lafronzt/tokens/dtcg/editorial-light.tokens.json'), 'utf8'));
if (interchange.brand.oxblood.$value.colorSpace !== 'srgb') throw new Error('DTCG color must use an sRGB object');
for (const f of ['@lafronzt/core/orchestral.css', '@lafronzt/core/fonts.css', '@lafronzt/core/print.css', '@lafronzt/tokens/css', '@lafronzt/tailwind/theme.css', '@lafronzt/themes/css/editorial.css']) {
  if (readFileSync(require.resolve(f), 'utf8').length < 100) throw new Error('empty ' + f);
}
console.log('consumer OK');
`,
);
try {
  sh('pnpm', ['install', '--ignore-workspace', '--prefer-offline'], app);
  console.log(sh('node', ['check.mjs'], app).trim());
} catch (e) {
  console.error(
    '✗ clean-consumer check failed:\n' + (e.stdout ?? '') + (e.stderr ?? '') + e.message,
  );
  process.exit(1);
}
console.log(
  `✓ packages: ${PKGS.length} tarballs verified and consumed from a clean project (${tmp})`,
);
