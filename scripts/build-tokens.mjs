// Builds all consumable token formats from tokens/**/*.json. Generated output is never committed.
import StyleDictionary from 'style-dictionary';
import ts from 'typescript';
import { mkdirSync, rmSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportDtcg } from './export-dtcg.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const T = (p) => resolve(ROOT, 'tokens', p);
export const THEMES = ['editorial', 'engineering', 'institutional'];
export const PREFIX = 'om';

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
const isPrimitivePath = (p) => PRIMITIVE_ROOTS.has(p[0]) || (p[0] === 'color' && RAMPS.has(p[1]));

const FLUID_MIN_VW = 22.5; // rem
const FLUID_MAX_VW = 80; // rem
const rem = (s) => parseFloat(s);
const round = (n) => Math.round(n * 1000) / 1000;

StyleDictionary.registerTransform({
  name: 'om/fluid',
  type: 'value',
  transitive: false,
  filter: (t) => t.$extensions?.['om.fluid'],
  transform: (t) => {
    const max = rem(t.$value);
    const min = rem(t.$extensions['om.fluid'].min);
    const slope = (max - min) / (FLUID_MAX_VW - FLUID_MIN_VW);
    const intercept = min - slope * FLUID_MIN_VW;
    return `clamp(${min}rem, ${round(intercept)}rem + ${round(slope * 100)}vw, ${max}rem)`;
  },
});
StyleDictionary.registerTransform({
  name: 'om/unit',
  type: 'value',
  filter: (t) => t.$extensions?.['om.unit'],
  transform: (t) => `${t.$value}${t.$extensions['om.unit']}`,
});
StyleDictionary.registerTransformGroup({
  name: 'om/css',
  transforms: [
    'attribute/cti',
    'color/css',
    'fontFamily/css',
    'cubicBezier/css',
    'shadow/css/shorthand',
    'strokeStyle/css/shorthand',
    'om/fluid',
    'om/unit',
  ],
});

const files = (dir) =>
  readdirSync(T(dir))
    .filter((f) => f.endsWith('.json'))
    .map((f) => T(`${dir}/${f}`));
const PRIM = files('primitive');
const FOUNDATION = T('semantic/foundation.json');
const COMPONENT = T('component/components.json');

/** Resolve a list of source files (later wins) into transformed flat tokens. */
async function resolveTokens(source) {
  const sd = new StyleDictionary({
    source,
    log: { warnings: 'disabled', verbosity: 'silent' },
    platforms: { css: { transformGroup: 'om/css', prefix: PREFIX } },
  });
  await sd.hasInitialized;
  const { allTokens } = await sd.getPlatformTokens('css');
  return allTokens;
}

const varName = (path) => `--${PREFIX}-${path.join('-')}`;
const REF = /\{([^}]+)\}/g;
const cssValue = (t) => {
  const orig = t.original.$value;
  if (typeof orig === 'string' && orig.includes('{'))
    return orig.replace(REF, (_, p) => `var(${varName(p.split('.'))})`);
  return String(t.$value);
};
const isDerived = (t) => {
  const o = t.original.$value;
  if (typeof o !== 'string') return false;
  return [...o.matchAll(REF)].some((m) => !isPrimitivePath(m[1].split('.')));
};
const decls = (tokens, indent = '    ') =>
  tokens
    .map(
      (t) =>
        `${indent}${varName(t.path)}: ${cssValue(t)};${t.$description ? ` /* ${t.$description.replace(/\*\//g, '')} */` : ''}`,
    )
    .join('\n');
const rule = (sel, tokens, indent = '  ') =>
  tokens.length ? `${indent}${sel} {\n${decls(tokens, indent + '  ')}\n${indent}}\n` : '';
const media = (inner) =>
  `  @media (prefers-color-scheme: dark) {\n${inner.replace(/^/gm, '  ')}  }\n`;
const fromFile = (tokens, file) => tokens.filter((t) => t.filePath === file);
const RECOMPUTE = ':root, [data-theme], [data-mode]';

export async function build() {
  const out = resolve(ROOT, 'packages/tokens/dist');
  rmSync(out, { recursive: true, force: true });
  for (const d of ['css', 'js', 'ts', 'json', 'dtcg'])
    mkdirSync(resolve(out, d), { recursive: true });

  const prim = await resolveTokens(PRIM);
  const lightFile = T('semantic/color.light.json');
  const darkFile = T('semantic/color.dark.json');
  const baseLight = await resolveTokens([...PRIM, FOUNDATION, lightFile, COMPONENT]);
  const baseDark = await resolveTokens([...PRIM, FOUNDATION, darkFile, COMPONENT]);

  const foundation = fromFile(baseLight, FOUNDATION);
  const colorLight = fromFile(baseLight, lightFile);
  const colorDark = fromFile(baseDark, darkFile);
  const component = fromFile(baseLight, COMPONENT);
  const derived = [...foundation.filter(isDerived), ...component];
  const rootStatic = foundation.filter((t) => !isDerived(t));

  const parts = {};
  parts.primitives = rule(
    ':root',
    fromFile(prim, PRIM[0]).concat(...PRIM.slice(1).map((f) => fromFile(prim, f))),
  );
  parts.foundation = rule(':root', rootStatic);
  parts.baseLight = rule(':root, [data-mode="light"]', colorLight);
  parts.baseDark = rule('[data-mode="dark"]', colorDark);
  parts.baseAuto = media(rule(':root[data-mode="system"]', colorDark));
  parts.derived = rule(RECOMPUTE, derived);

  const themeCss = {};
  const resolved = { editorial: {}, engineering: {}, institutional: {} };
  for (const name of THEMES) {
    const common = T(`themes/${name}/common.json`);
    const li = T(`themes/${name}/light.json`);
    const da = T(`themes/${name}/dark.json`);
    const tLight = await resolveTokens([...PRIM, FOUNDATION, lightFile, COMPONENT, common, li]);
    const tDark = await resolveTokens([...PRIM, FOUNDATION, darkFile, COMPONENT, common, da]);
    resolved[name] = { light: tLight, dark: tDark };
    const c = fromFile(tLight, common);
    const l = fromFile(tLight, li);
    const d = fromFile(tDark, da);
    const sel = `[data-theme="${name}"]`;
    themeCss[name] =
      `  /* theme: ${name} */\n` +
      rule(sel, c) +
      rule(`${sel}:not([data-mode="dark"])`, l) +
      rule(`${sel}[data-mode="dark"]`, d) +
      media(rule(`${sel}[data-mode="system"]`, d));
  }

  const layer = (body) => `@layer om.tokens {\n${body}}\n`;
  const banner =
    '/* GENERATED by scripts/build-tokens.mjs from the DTCG sources in tokens/. Do not edit. */\n';
  const baseBody =
    parts.primitives +
    parts.foundation +
    parts.baseLight +
    parts.baseDark +
    parts.baseAuto +
    parts.derived;
  writeFileSync(resolve(out, 'css/base.css'), banner + layer(baseBody));
  for (const name of THEMES)
    writeFileSync(resolve(out, `css/theme-${name}.css`), banner + layer(themeCss[name]));
  writeFileSync(
    resolve(out, 'css/tokens.css'),
    banner + layer(baseBody + THEMES.map((n) => themeCss[n]).join('')),
  );

  // ---- JSON / JS / TS ----
  const nest = (list, valueOf = (t) => t.$value) => {
    const o = {};
    for (const t of list) {
      let c = o;
      t.path.slice(0, -1).forEach((k) => (c = c[k] ??= {}));
      c[t.path.at(-1)] = valueOf(t);
    }
    return o;
  };
  const sem = (list) =>
    list.filter(
      (t) =>
        !isPrimitivePath(t.path) && !component.some((c) => c.path.join('.') === t.path.join('.')),
    );
  const data = {
    meta: { name: '@lafronzt/tokens', prefix: PREFIX, themes: THEMES, modes: ['light', 'dark'] },
    primitive: nest(prim),
    semantic: { light: nest(sem(baseLight)), dark: nest(sem(baseDark)) },
    themes: Object.fromEntries(
      THEMES.map((n) => [
        n,
        { light: nest(sem(resolved[n].light)), dark: nest(sem(resolved[n].dark)) },
      ]),
    ),
    component: nest(component),
  };
  writeFileSync(resolve(out, 'json/tokens.json'), JSON.stringify(data, null, 2) + '\n');
  const allPaths = [...new Set([...baseLight, ...baseDark].map((t) => t.path.join('.')))].sort();
  const cssVars = Object.fromEntries(
    allPaths.map((p) => [p, `--${PREFIX}-${p.split('.').join('-')}`]),
  );
  writeFileSync(resolve(out, 'json/css-variables.json'), JSON.stringify(cssVars, null, 2) + '\n');

  const tsBody = `${banner}export const tokens = ${JSON.stringify(data, null, 2)} as const;\n\nexport const cssVariables = ${JSON.stringify(cssVars, null, 2)} as const;\n\nexport type TokenPath = keyof typeof cssVariables;\nexport type ThemeName = ${THEMES.map((t) => `'${t}'`).join(' | ')};\nexport type ColorMode = 'light' | 'dark';\n\nexport const themes = ${JSON.stringify(THEMES)} as const;\nexport const modes = ['light', 'dark'] as const;\n\n/** Returns \`var(--om-…)\` for a token path. Prefer this over hard-coding values. */\nexport function cssVar(path: TokenPath): string {\n  return \`var(\${cssVariables[path]})\`;\n}\n`;
  writeFileSync(resolve(out, 'ts/tokens.ts'), tsBody);
  // Compile the generated TS to ESM + declarations so JS and TS consumers share one artifact.
  const program = ts.createProgram([resolve(out, 'ts/tokens.ts')], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    declaration: true,
    strict: true,
    outDir: resolve(out, 'js'),
    skipLibCheck: true,
    types: [],
  });
  const emit = program.emit();
  const diags = ts.getPreEmitDiagnostics(program).concat(emit.diagnostics);
  if (diags.length)
    throw new Error(
      ts.formatDiagnostics(diags, {
        getCanonicalFileName: (f) => f,
        getCurrentDirectory: () => ROOT,
        getNewLine: () => '\n',
      }),
    );
  const dtcgModes = { base: { light: baseLight, dark: baseDark }, ...resolved };
  for (const [family, modes] of Object.entries(dtcgModes)) {
    for (const [mode, list] of Object.entries(modes)) {
      const file = resolve(out, 'dtcg', `${family}-${mode}.tokens.json`);
      writeFileSync(file, JSON.stringify(exportDtcg(list), null, 2) + '\n');
    }
  }

  // themes package gets per-theme CSS
  const tOut = resolve(ROOT, 'packages/themes/dist/css');
  rmSync(resolve(ROOT, 'packages/themes/dist/css'), { recursive: true, force: true });
  mkdirSync(tOut, { recursive: true });
  for (const name of THEMES)
    writeFileSync(resolve(tOut, `${name}.css`), banner + layer(themeCss[name]));
  writeFileSync(resolve(tOut, 'all.css'), banner + layer(THEMES.map((n) => themeCss[n]).join('')));

  console.log(
    `tokens: ${allPaths.length} paths · ${THEMES.length} themes × 2 modes → packages/tokens/dist, packages/themes/dist`,
  );
  return { data, resolved, baseLight, baseDark };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await build();
