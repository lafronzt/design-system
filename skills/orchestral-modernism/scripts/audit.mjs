#!/usr/bin/env node
// Orchestral Modernism audit: finds hard-coded visual values and common a11y smells in a consuming project.
// Zero dependencies. Usage: node audit.mjs <dir> [--warn] [--ignore <regex>] [--json]
// Suppress a line with a comment containing `om-deviation:` (reason required) or `om-allow:`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const root = resolve(args.find((a) => !a.startsWith('--') && a !== val('--ignore')) ?? '.');
const ignoreRe = val('--ignore') ? new RegExp(val('--ignore')) : null;
const EXT = new Set([
  '.css',
  '.scss',
  '.less',
  '.tsx',
  '.jsx',
  '.ts',
  '.js',
  '.mjs',
  '.astro',
  '.html',
  '.vue',
  '.svelte',
  '.mdx',
]);
const SKIP_DIR = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.next',
  '.astro',
  '.turbo',
  'coverage',
  '.wrangler',
]);

const RULES = [
  {
    id: 'hex-color',
    re: /#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-zA-Z_-])/,
    msg: 'Hard-coded hex colour. Use a semantic token: var(--om-color-…).',
    skip: (l) =>
      /^\s*(href|<a\b)|&#\d+|url\(#|id=|href=["']#|["']#[a-z-]+["']\s*[,)]|\{#|#[a-z]/i.test(l) &&
      !/#[0-9a-fA-F]{6}\b/.test(l),
  },
  {
    id: 'color-function',
    re: /\b(rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|hwb)\(/,
    msg: 'Colour function with literal values. Use tokens (color-mix() with tokens is fine).',
    skip: (l) => /color-mix\(|var\(--/.test(l) && !/\b(rgb|hsl)a?\(\s*\d/.test(l),
  },
  {
    id: 'raw-spacing',
    re: /\b(margin|padding|gap|row-gap|column-gap|inset|top|right|bottom|left)(-[a-z]+)*\s*:\s*[^;{}]*\b\d*\.?\d+(px|rem)\b/,
    msg: 'Raw px/rem spacing. Use var(--om-space-*) or --om-density-*.',
    skip: (l) => /^\s*(--|\/\/)|(^|[^\w-])0px\b(?!\d)/.test(l) && !/[1-9]\d*(px|rem)/.test(l),
  },
  {
    id: 'raw-font-size',
    re: /\bfont-size\s*:\s*[^;{}]*\b\d*\.?\d+(px|rem|pt)\b/,
    msg: 'Raw font-size. Use var(--om-font-size-*) or a type role.',
  },
  {
    id: 'raw-radius',
    re: /\bborder-radius\s*:\s*[^;{}]*\b\d*\.?\d+(px|rem)\b/,
    msg: 'Raw radius. Use var(--om-radius-*) or var(--om-shape-*).',
  },
  {
    id: 'raw-shadow',
    re: /\bbox-shadow\s*:\s*(?!none|var\()/,
    msg: 'Raw box-shadow. Use var(--om-elevation-*).',
  },
  { id: 'raw-z-index', re: /\bz-index\s*:\s*-?\d+/, msg: 'Raw z-index. Use var(--om-z-index-*).' },
  {
    id: 'pill-radius',
    re: /border-radius\s*:\s*(9999px|999px|50%|100vmax)/,
    msg: 'Pill/circle radius is reserved for avatars and status dots (use --om-radius-full).',
  },
  {
    id: 'outline-none',
    re: /outline\s*:\s*(none|0)\b/,
    msg: 'Removing the focus outline. Keep the global focus ring or provide an equivalent ≥3:1 indicator.',
    skip: (l) => /:focus:not\(:focus-visible\)/.test(l),
  },
  {
    id: 'font-family-literal',
    re: /font-family\s*:\s*(?=\S)(?!var\(|inherit)[^;{}]*\b(Arial|Helvetica|Inter|Roboto|system-ui|Georgia|Times|sans-serif|serif|monospace)\b/i,
    msg: 'Literal font stack. Use var(--om-type-family-*) / var(--om-font-family-*).',
  },
  {
    id: 'img-alt',
    re: /<img\b(?![^>]*\balt\s*=)[^>]*>/,
    msg: '<img> without alt. Use alt="" for decorative images.',
  },
  {
    id: 'click-div',
    re: /<(div|span)\b[^>]*\bonClick\s*=/,
    msg: 'Click handler on a non-interactive element. Use <button> or <a>.',
  },
  {
    id: 'tabindex-positive',
    re: /tabindex\s*=\s*["']?[1-9]/i,
    msg: 'Positive tabindex breaks focus order.',
  },
  {
    id: 'important',
    re: /!important/,
    msg: '!important. Override via tokens or an unlayered rule instead.',
    skip: (l) => /prefers-reduced-motion|om-allow|om-deviation/.test(l),
  },
];

const findings = [];
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) {
      if (!SKIP_DIR.has(name)) walk(p);
      continue;
    }
    if (!EXT.has(extname(name)) || (ignoreRe && ignoreRe.test(p))) continue;
    const text = readFileSync(p, 'utf8');
    text.split('\n').forEach((line, i) => {
      if (
        /om-deviation:|om-allow:/.test(line) ||
        (/^\s*(\/\/|\/\*|\*)/.test(line) && !/[;{]/.test(line))
      )
        return;
      for (const r of RULES)
        if (r.re.test(line) && !(r.skip && r.skip(line)))
          findings.push({
            file: relative(root, p),
            line: i + 1,
            rule: r.id,
            msg: r.msg,
            text: line.trim().slice(0, 120),
          });
    });
  }
}
walk(root);

if (flag('--json')) console.log(JSON.stringify(findings, null, 2));
else {
  for (const f of findings) console.log(`${f.file}:${f.line}  [${f.rule}] ${f.msg}\n    ${f.text}`);
  console.log(
    findings.length
      ? `\n${findings.length} finding(s). Fix, or annotate a justified exception with "om-deviation: <reason>".`
      : '✓ No hard-coded visual values or common a11y smells found. (Automated checks do not prove accessibility; run manual checks.)',
  );
}
process.exit(findings.length && !flag('--warn') ? 1 : 0);
