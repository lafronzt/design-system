// @vitest-environment node
import { describe, expect, it, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { build } from '../scripts/build-tokens.mjs';
import { computeContrast } from '../scripts/validate-contrast.mjs';

const ROOT = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(ROOT, p), 'utf8');

describe('token build', () => {
  beforeAll(async () => {
    await build();
  }, 60_000);

  it('emits the brand primitives with exact hex values', () => {
    const css = read('packages/tokens/dist/css/base.css');
    const tokens = JSON.parse(read('packages/tokens/dist/json/tokens.json'));
    const expected = {
      parchment: '#F6F0E5',
      'la-fronz-red': '#740000',
      oxblood: '#681F2D',
      carbon: '#231F20',
      'antique-brass': '#B58A4B',
      'heritage-olive': '#4D573A',
      'midnight-petrol': '#253C47',
      'warm-stone': '#D9CCB8',
      'dark-walnut': '#2F271F',
    };
    for (const [k, hex] of Object.entries(expected))
      expect(tokens.primitive.brand[k].toUpperCase(), k).toBe(hex);
    expect(css).toContain('@layer om.tokens');
  });

  it('defines every theme in both modes with the documented selectors', () => {
    const css = read('packages/tokens/dist/css/tokens.css');
    for (const t of ['editorial', 'engineering', 'institutional']) {
      expect(css).toContain(`[data-theme="${t}"]:not([data-mode="dark"])`);
      expect(css).toContain(`[data-theme="${t}"][data-mode="dark"]`);
    }
    expect(css).toContain('prefers-color-scheme: dark');
  });

  it('exports self-contained DTCG 2025.10 documents across families and modes', () => {
    const dir = 'packages/tokens/dist/dtcg';
    const web = JSON.parse(read('packages/tokens/dist/json/tokens.json'));
    for (const family of ['base', 'editorial', 'engineering', 'institutional']) {
      const expected = family === 'base' ? web.semantic : web.themes[family];
      for (const mode of ['light', 'dark']) {
        const document = JSON.parse(read(`${dir}/${family}-${mode}.tokens.json`));
        expect(document.brand.oxblood.$value).toEqual({
          colorSpace: 'srgb',
          components: [104 / 255, 31 / 255, 45 / 255],
          hex: '#681f2d',
        });
        expect(document.color.surface.page.$value.hex).toBe(expected[mode].color.surface.page);
        expect(document.space['1'].$value).toEqual({ value: 4, unit: 'px' });
        expect(document.font.size.lg.$value).toEqual({ value: 1.1875, unit: 'rem' });
        expect(document.font.size.lg.$extensions['com.lafronzt.web'].cssValue).toMatch(/^clamp/);
        expect(document.font.tracking.tight.$value).toBe(-0.015);
        expect(document.font.family.sans.$value[0]).toBe('IBM Plex Sans');
        expect(document.elevation.overlay.$value.offsetY).toEqual({ value: 8, unit: 'px' });
      }
    }
  });

  it('uses a 4px spacing base and architectural radii', () => {
    const t = JSON.parse(read('packages/tokens/dist/json/tokens.json')).primitive;
    expect(t.space['1']).toBe('4px');
    expect([t.radius.sm, t.radius.md, t.radius.lg]).toEqual(['2px', '4px', '8px']);
  });

  it('exposes typed css variable lookup', async () => {
    const m = await import(resolve(ROOT, 'packages/tokens/dist/js/tokens.js'));
    expect(m.cssVar('color.surface.page')).toBe('var(--om-color-surface-page)');
  });

  it('component CSS contains no hard-coded colours or px/rem literals outside tokens', () => {
    const dir = resolve(ROOT, 'packages/core/src');
    const files = [
      ...readdirSync(dir)
        .filter((f) => f.endsWith('.css'))
        .map((f) => resolve(dir, f)),
      ...readdirSync(resolve(dir, 'components')).map((f) => resolve(dir, 'components', f)),
    ];
    const offenders: string[] = [];
    for (const f of files) {
      read(f.replace(ROOT + '/', ''))
        .split('\n')
        .forEach((line, i) => {
          const l = line.replace(/\/\*.*?\*\//g, '');
          if (
            /#[0-9a-fA-F]{3,8}\b/.test(l) ||
            /\b(rgb|hsl|oklch|lab)a?\(/.test(l) ||
            /[:(\s]-?\d*\.?\d+(px|rem)\b/.test(l)
          )
            offenders.push(`${f.split('/src/')[1]}:${i + 1}: ${line.trim()}`);
        });
    }
    // 1px visually-hidden box is an allowed exception.
    expect(offenders.filter((o) => !/utilities\.css.*1px/.test(o))).toEqual([]);
  });
});

describe('accessibility of the palette', () => {
  it('passes every declared WCAG contrast pair in all themes and modes', async () => {
    const { rows, failures } = await computeContrast();
    expect(rows.length).toBeGreaterThan(500);
    expect(failures).toEqual([]);
  }, 60_000);
});

describe('La Fronz Red and Oxblood (ADR-018)', () => {
  const tokens = () => JSON.parse(read('packages/tokens/dist/json/tokens.json'));

  it('keeps both reds exact and the La Fronz ramp anchored at 700', () => {
    const t = tokens();
    expect(t.primitive.color.fronz['700'].toUpperCase()).toBe('#740000');
    expect(t.primitive.color.oxblood['700'].toUpperCase()).toBe('#681F2D');
    expect(t.primitive.brand['la-fronz-red'].toUpperCase()).toBe('#740000');
  });

  it('exposes signature and expression brand tokens in light and dark', () => {
    const t = tokens();
    for (const mode of ['light', 'dark'] as const)
      for (const role of ['signature', 'expression'])
        for (const k of ['bg', 'bg-hover', 'bg-active', 'fg', 'text', 'subtle', 'border'])
          expect(t.semantic[mode].color.brand[role][k], `${mode} ${role} ${k}`).toBeTruthy();
  });

  it('gives each theme one dominant accent (brand guide): La Fronz default, Oxblood Editorial, Petrol Engineering, Olive Institutional', () => {
    const css = read('packages/tokens/dist/css/tokens.css');
    expect(css).toMatch(/--om-color-action-primary-bg:\s*var\(--om-color-fronz-700\)/);
    const primary = (t: string) =>
      read(`packages/tokens/dist/css/theme-${t}.css`).match(
        /--om-color-action-primary-bg:\s*var\(--om-color-(\w+)-\d+\)/,
      )?.[1];
    expect(primary('editorial')).toBe('oxblood');
    expect(primary('engineering')).toBe('petrol');
    expect(primary('institutional')).toBe('olive');
    const editorial = read('packages/tokens/dist/css/theme-editorial.css');
    expect(editorial).toMatch(/--om-color-text-link:\s*var\(--om-color-oxblood-700\)/);
    expect(editorial).toMatch(/--om-color-text-accent:\s*var\(--om-color-oxblood-700\)/);
  });

  it('keeps transitions within the brand guide range of 150-250ms', () => {
    const t = JSON.parse(read('packages/tokens/dist/json/tokens.json')).primitive.motion.duration;
    for (const k of ['fast', 'base', 'slow']) {
      const ms = parseInt(t[k], 10);
      expect(ms, k).toBeGreaterThanOrEqual(150);
      expect(ms, k).toBeLessThanOrEqual(250);
    }
  });

  it('ships optional Saira Extra Condensed for short labels only', () => {
    const fonts = read('packages/core/dist/fonts.css');
    expect(fonts).toContain("font-family: 'Saira Extra Condensed'");
    expect(read('packages/core/dist/orchestral.css')).toMatch(/\.om-wayfinding/);
  });

  it('does not use walnut surfaces or brass actions in any theme (ADR-021)', () => {
    for (const t of ['editorial', 'engineering', 'institutional']) {
      const theme = read(`packages/tokens/dist/css/theme-${t}.css`);
      expect(theme, t).not.toMatch(/--om-color-surface-[a-z]+:\s*var\(--om-color-walnut/);
      expect(theme, t).not.toMatch(/--om-color-action-primary-bg:\s*var\(--om-color-brass/);
    }
  });

  it('defaults to light: dark applies only for data-mode="dark" or an explicit "system"', () => {
    const css = read('packages/tokens/dist/css/tokens.css');
    expect(css).not.toContain(':not([data-mode]) {');
    expect(css).toContain('[data-mode="system"]');
    const core = read('packages/core/dist/orchestral.css');
    expect(core).not.toMatch(/:root:not\(\[data-mode\]\)/);
  });

  it('keeps display type restrained and Fraunces for editorial headings only (ADR-021)', () => {
    const t = JSON.parse(read('packages/tokens/dist/json/tokens.json'));
    const px = (v: string) =>
      Math.max(...[...v.matchAll(/([\d.]+)rem/g)].map((m) => parseFloat(m[1]!))) * 16;
    expect(px(t.primitive.font.size['5xl'])).toBeLessThanOrEqual(64);
    const css = read('packages/tokens/dist/css/base.css');
    expect(css).toMatch(/--om-type-display-size:\s*var\(--om-font-size-5xl\)/);
    expect(css).toMatch(/--om-type-family-heading:\s*var\(--om-font-family-sans\)/);
    const editorial = read('packages/tokens/dist/css/theme-editorial.css');
    expect(editorial).toMatch(/--om-type-h1-family:\s*var\(--om-font-family-serif\)/);
    expect(editorial).not.toMatch(/--om-type-h3-family/);
  });

  it('sets long-form prose at 16-18px with a 60-75 character measure', () => {
    const t = JSON.parse(read('packages/tokens/dist/json/tokens.json')).primitive;
    const rems = (v: string) => [...v.matchAll(/([\d.]+)rem/g)].map((m) => parseFloat(m[1]!) * 16);
    const all = rems(t.font.size.prose); // clamp(min, preferred, max): the first and last are the bounds
    const lg = [all[0]!, all.at(-1)!];
    expect(Math.min(...lg)).toBeGreaterThanOrEqual(16);
    expect(Math.max(...lg)).toBeLessThanOrEqual(18);
    const css = read('packages/tokens/dist/css/base.css');
    expect(css).toMatch(/--om-type-prose-size:\s*var\(--om-font-size-prose\)/);
    // average Latin text width is ~0.5em, so characters per line ~= measure / (0.5 * size)
    const measure = rems(t.layout['measure-prose'])[0]!;
    for (const size of [Math.min(...lg), Math.max(...lg)]) {
      const cpl = measure / (0.5 * size);
      expect(cpl).toBeGreaterThanOrEqual(60);
      expect(cpl).toBeLessThanOrEqual(75);
    }
    expect(Number(t.font['line-height'].reading)).toBeGreaterThanOrEqual(1.6);
  });

  it('checks both reds in every theme and mode, and the two reds must fail against each other', async () => {
    const m = JSON.parse(read('tokens/contrast-pairs.json'));
    const forbidden = m.forbidden.filter((x: { fg: string }) =>
      /brand\.(signature|expression)/.test(x.fg),
    );
    expect(forbidden.length).toBeGreaterThanOrEqual(3);
    const { rows, failures } = await computeContrast();
    const brand = rows.filter((r: { fg: string }) =>
      /color\.brand\.(signature|expression)/.test(r.fg),
    );
    expect(brand.length).toBeGreaterThanOrEqual(8 * 16); // every theme x mode
    expect(failures).toEqual([]); // includes "forbidden-passes" if the reds ever stop clashing
    expect(
      new Set(brand.map((r: { theme: string; mode: string }) => `${r.theme}/${r.mode}`)).size,
    ).toBe(8);
  }, 60_000);
});
