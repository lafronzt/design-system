// Publishes the built core CSS and fonts with the docs site at /om/, so any project can
// <link> https://brand.lafronz.com/om/orchestral.css without a package manager.
// Output is generated (git-ignored): apps/docs/public/om.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = resolve(ROOT, 'packages/core/dist');
const OUT = resolve(ROOT, 'apps/docs/public/om');
const version = JSON.parse(
  readFileSync(resolve(ROOT, 'packages/core/package.json'), 'utf8'),
).version;

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
for (const f of ['orchestral.css', 'styles.css', 'fonts.css', 'carousel.js', 'print.css'])
  cpSync(resolve(SRC, f), resolve(OUT, f));
cpSync(resolve(SRC, 'fonts'), resolve(OUT, 'fonts'), { recursive: true });
writeFileSync(
  resolve(OUT, 'README.txt'),
  `Orchestral Modernism core CSS v${version}\n\n<link rel="stylesheet" href="https://brand.lafronz.com/om/fonts.css">\n<link rel="stylesheet" href="https://brand.lafronz.com/om/orchestral.css">\n\nThis path always serves the latest build. For production apps prefer the versioned @lafronzt/core package.\nFonts: SIL OFL 1.1 (see fonts/LICENSE-*.txt).\n`,
);
console.log(`core css → apps/docs/public/om (v${version})`);
