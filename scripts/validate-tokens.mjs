// Structural validation of tokens/**/*.json: DTCG shape, resolvable references, layering rules, theme parity.
import Ajv from 'ajv';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TOK = resolve(ROOT, 'tokens');
const TYPES = [
  'color',
  'dimension',
  'fontFamily',
  'fontWeight',
  'duration',
  'cubicBezier',
  'number',
  'strokeStyle',
  'border',
  'transition',
  'shadow',
  'gradient',
  'typography',
];
const PRIMITIVE_ROOTS = new Set([
  'brand',
  'space',
  'size',
  'radius',
  'border',
  'motion',
  'opacity',
  'z-index',
  'breakpoint',
  'layout',
  'font',
]);
const RAMPS = new Set([
  'neutral',
  'fronz',
  'oxblood',
  'brass',
  'olive',
  'petrol',
  'walnut',
  'success',
  'warning',
  'danger',
  'info',
  'plum',
  'terracotta',
]);
const isPrimitive = (p) => PRIMITIVE_ROOTS.has(p[0]) || (p[0] === 'color' && RAMPS.has(p[1]));

const ajv = new Ajv({ strict: false });
const tokenSchema = ajv.compile({
  type: 'object',
  required: ['$value'],
  properties: {
    $type: { enum: TYPES },
    $description: { type: 'string' },
    $extensions: { type: 'object' },
    $value: { type: ['string', 'number', 'object', 'array'] },
  },
});

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = resolve(dir, f);
    return statSync(p).isDirectory()
      ? walk(p)
      : p.endsWith('.json') && !p.endsWith('contrast-pairs.json')
        ? [p]
        : [];
  });
const errors = [];
const err = (file, msg) => errors.push(`${relative(ROOT, file)}: ${msg}`);

function flatten(obj, file, path = [], inheritedType) {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    if (k.startsWith('$')) continue;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if ('$value' in v) {
        const type = v.$type ?? inheritedType;
        if (!tokenSchema(v))
          err(file, `${[...path, k].join('.')} invalid: ${ajv.errorsText(tokenSchema.errors)}`);
        if (!type) err(file, `${[...path, k].join('.')} has no $type (own or inherited)`);
        if (/[.{}]/.test(k)) err(file, `illegal character in token name "${k}"`);
        out.push({ path: [...path, k], value: v.$value, type, file });
      } else out.push(...flatten(v, file, [...path, k], v.$type ?? inheritedType));
    }
  }
  return out;
}

const all = [];
for (const f of walk(TOK)) {
  const j = JSON.parse(readFileSync(f, 'utf8'));
  all.push(...flatten(j, f));
}

// Reference resolution against the union of every file (themes may override but must reference real paths).
const known = new Set(all.map((t) => t.path.join('.')));
const REF = /\{([^}]+)\}/g;
for (const t of all) {
  const refs = typeof t.value === 'string' ? [...t.value.matchAll(REF)].map((m) => m[1]) : [];
  for (const r of refs)
    if (!known.has(r)) err(t.file, `${t.path.join('.')} → unresolved reference {${r}}`);
  const layer = relative(TOK, t.file).split('/')[0];
  const isHex = typeof t.value === 'string' && /^#[0-9a-f]{3,8}$/i.test(t.value);
  const isElevation = t.path[0] === 'elevation';
  // Layer discipline
  if (layer !== 'primitive' && isHex && !isElevation)
    err(
      t.file,
      `${t.path.join('.')} hard-codes ${t.value}; semantic/theme/component layers must reference tokens`,
    );
  if (layer === 'component')
    for (const r of refs)
      if (isPrimitive(r.split('.')) && !/^(border|space)\./.test(r))
        err(
          t.file,
          `${t.path.join('.')} references primitive {${r}}; component tokens must reference semantic tokens`,
        );
  if (layer === 'themes' && refs.some((r) => !isPrimitive(r.split('.'))))
    err(
      t.file,
      `${t.path.join('.')} references a semantic token; themes must override using primitives`,
    );
  if (layer === 'primitive' && refs.some((r) => r.startsWith('type.') || r.startsWith('density.')))
    err(t.file, `${t.path.join('.')} primitive references semantic layer`);
}

// Base light/dark parity (themes may override a single mode; see css selector design in build-tokens)
const keys = (rel) =>
  new Set(all.filter((t) => relative(TOK, t.file) === rel).map((t) => t.path.join('.')));
const diff = (a, b) => [...a].filter((x) => !b.has(x));
{
  const l = keys('semantic/color.light.json');
  const d = keys('semantic/color.dark.json');
  const semantic = new Set([...l, ...keys('semantic/foundation.json')]);
  for (const k of diff(l, d))
    err(resolve(TOK, 'semantic/color.dark.json'), `missing ${k} (present in light)`);
  for (const k of diff(d, l))
    err(resolve(TOK, 'semantic/color.light.json'), `missing ${k} (present in dark)`);
  for (const theme of readdirSync(resolve(TOK, 'themes'))) {
    const tl = keys(`themes/${theme}/light.json`);
    const td = keys(`themes/${theme}/dark.json`);
    // Light overrides are scoped with :not([data-mode="dark"]), so a theme may override one mode only.
    for (const k of [...tl, ...td, ...keys(`themes/${theme}/common.json`)])
      if (!semantic.has(k)) err(resolve(TOK, `themes/${theme}`), `override ${k} has no base token`);
    for (const k of [...tl, ...td])
      if (!l.has(k))
        err(resolve(TOK, `themes/${theme}`), `colour override ${k} not in base colour set`);
  }
}

// Spec constraints from the brief
const sp = all.filter((t) => t.path[0] === 'space' && t.path[1] !== 'px' && t.path[1] !== '0');
for (const t of sp)
  if (parseFloat(t.value) % 4 !== 0)
    err(t.file, `space.${t.path[1]} = ${t.value} is not a multiple of the 4px base`);
const radii = all
  .filter((t) => t.path[0] === 'radius' && !['none', 'full'].includes(t.path[1]))
  .map((t) => t.value);
for (const r of radii)
  if (!['2px', '4px', '8px'].includes(r)) err(TOK, `radius ${r} outside architectural set 2/4/8`);

if (errors.length) {
  console.error(`✗ ${errors.length} token error(s):\n  ` + errors.join('\n  '));
  process.exit(1);
}
console.log(
  `✓ tokens: ${all.length} tokens valid (schema, references, layering, parity, 4px grid, radii)`,
);
