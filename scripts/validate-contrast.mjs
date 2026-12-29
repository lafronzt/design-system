// Verifies WCAG 2.2 contrast for every declared pair, in every theme x mode. Exits non-zero on failure.
import { wcagContrast, differenceCiede2000, converter, parse } from 'culori';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, THEMES } from './build-tokens.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(resolve(ROOT, 'tokens/contrast-pairs.json'), 'utf8'));
const lab = converter('lab');

export async function computeContrast() {
  const { resolved, baseLight, baseDark } = await build();
  const sets = { base: { light: baseLight, dark: baseDark }, ...resolved };
  const rows = [];
  const failures = [];
  const notes = [];
  for (const [theme, modes] of Object.entries(sets)) {
    for (const [mode, tokens] of Object.entries(modes)) {
      const map = new Map(tokens.map((t) => [t.path.join('.'), String(t.$value)]));
      const get = (p) => {
        const v = map.get(p);
        if (!v) throw new Error(`Unknown token in contrast manifest: ${p}`);
        return v;
      };
      for (const pair of manifest.pairs) {
        for (const bg of pair.bg) {
          const ratio = wcagContrast(parse(get(pair.fg)), parse(get(bg)));
          const min = manifest.thresholds[pair.kind];
          const row = {
            theme,
            mode,
            fg: pair.fg,
            bg,
            kind: pair.kind,
            ratio: Math.round(ratio * 100) / 100,
            min,
            pass: ratio >= min,
          };
          rows.push(row);
          if (!row.pass) failures.push(row);
        }
      }
      for (const f of manifest.forbidden) {
        if (f.modes && !f.modes.includes(mode)) continue;
        for (const bg of f.bg) {
          const ratio = wcagContrast(parse(get(f.fg)), parse(get(bg)));
          if (ratio >= manifest.thresholds[f.kind])
            failures.push({
              theme,
              mode,
              fg: f.fg,
              bg,
              kind: 'forbidden-passes',
              ratio,
              min: `<${manifest.thresholds[f.kind]}`,
              note: f.note,
            });
        }
      }
      // Categorical distinctness (CIEDE2000) + sequential monotonic lightness
      const cat = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => parse(get(`color.dataviz.categorical.${i}`)));
      let minDE = Infinity;
      let pairAt = '';
      cat.forEach((a, i) =>
        cat.forEach((b, j) => {
          if (j > i) {
            const de = differenceCiede2000()(a, b);
            if (de < minDE) {
              minDE = de;
              pairAt = `${i + 1}/${j + 1}`;
            }
          }
        }),
      );
      if (minDE < 10)
        failures.push({
          theme,
          mode,
          fg: `dataviz.categorical ${pairAt}`,
          bg: 'pairwise ΔE2000',
          kind: 'distinct',
          ratio: Math.round(minDE * 10) / 10,
          min: 10,
        });
      const L = [1, 2, 3, 4, 5, 6, 7].map(
        (i) => lab(parse(get(`color.dataviz.sequential.${i}`))).l,
      );
      const dir = Math.sign(L[6] - L[0]);
      if (!L.every((l, i) => i === 0 || Math.sign(l - L[i - 1]) === dir))
        failures.push({
          theme,
          mode,
          fg: 'dataviz.sequential',
          bg: 'monotonic lightness',
          kind: 'sequential',
          ratio: 0,
          min: 'monotonic',
        });
      rows.push({
        theme,
        mode,
        fg: 'dataviz.categorical',
        bg: 'min pairwise ΔE2000',
        kind: 'distinct',
        ratio: Math.round(minDE * 10) / 10,
        min: 10,
        pass: minDE >= 10,
      });
    }
  }
  return { rows, failures, notes };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { rows, failures } = await computeContrast();
  const out = resolve(ROOT, 'packages/tokens/dist/json/contrast-report.json');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(
    out,
    JSON.stringify(
      { generatedBy: 'scripts/validate-contrast.mjs', themes: ['base', ...THEMES], rows },
      null,
      2,
    ),
  );
  if (failures.length) {
    console.error(`\n✗ ${failures.length} contrast failure(s):`);
    for (const f of failures)
      console.error(
        `  [${f.theme}/${f.mode}] ${f.fg} on ${f.bg}: ${f.ratio} (need ${f.min}) ${f.note ?? ''}`,
      );
    process.exit(1);
  }
  console.log(
    `✓ contrast: ${rows.length} checks across ${new Set(rows.map((r) => `${r.theme}/${r.mode}`)).size} theme/mode combinations passed`,
  );
}
