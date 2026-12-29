#!/usr/bin/env node
// Validates the skill against the Agent Skills conventions and repo invariants. Zero dependencies.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const e = (m) => errors.push(m);
const skillMd = readFileSync(join(dir, 'SKILL.md'), 'utf8');
const m = skillMd.match(/^---\n([\s\S]*?)\n---\n/);
if (!m) e('SKILL.md: missing YAML frontmatter');
const fm = m?.[1] ?? '';
const get = (k) => fm.match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1]?.trim();
const name = get('name');
if (name !== 'orchestral-modernism') e(`name must be "orchestral-modernism" (got ${name})`);
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name ?? '') || (name ?? '').length > 64)
  e('name must be lowercase kebab-case, ≤64 chars');
if (name !== dir.split('/').at(-1)) e('name must match directory name');
const desc = get('description') ?? '';
if (desc.length < 50 || desc.length > 1024) e(`description length ${desc.length} outside 50–1024`);
if (!/^\s+version:\s*["']?\d+\.\d+\.\d+["']?/m.test(fm)) e('metadata.version (semver) required');
const lines = skillMd.split('\n').length;
if (lines > 150)
  e(`SKILL.md is ${lines} lines; keep it concise (≤150) and move detail to references/`);

// Referenced files exist
for (const ref of new Set(
  [...skillMd.matchAll(/`((?:references|assets|scripts)\/[^`\s]+?)`/g)].map((x) => x[1]),
)) {
  if (!existsSync(join(dir, ref.replace(/\/$/, '')))) e(`SKILL.md references missing path: ${ref}`);
}
// Version in sync with packages
const pkg = JSON.parse(readFileSync(resolve(dir, '../../packages/tokens/package.json'), 'utf8'));
const skillVersion = fm.match(/version:\s*["']?(\d+\.\d+\.\d+)["']?/)?.[1];
if (existsSync(resolve(dir, '../../packages/tokens/package.json')) && skillVersion !== pkg.version)
  e(`skill version ${skillVersion} != @lafronzt/tokens ${pkg.version} (bump together)`);
// No remote-fetch instructions
for (const f of [
  'SKILL.md',
  ...readdirSync(join(dir, 'references')).map((x) => `references/${x}`),
]) {
  const t = readFileSync(join(dir, f), 'utf8');
  if (/curl\s|wget\s|WebFetch|fetch\(['"]https?:/.test(t))
    e(`${f}: instructs remote retrieval; the skill must work offline`);
}
// Token reference present and non-trivial
const tr = join(dir, 'assets/token-reference.md');
if (!existsSync(tr) || statSync(tr).size < 2000)
  e('assets/token-reference.md missing/empty; run `pnpm skill:reference`');

if (errors.length) {
  console.error('✗ skill validation failed:\n  ' + errors.join('\n  '));
  process.exit(1);
}
console.log(`✓ skill: valid (v${skillVersion}, ${lines} lines in SKILL.md)`);
