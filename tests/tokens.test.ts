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

  it('makes La Fronz Red the default primary and Oxblood the Editorial primary', () => {
    const css = read('packages/tokens/dist/css/tokens.css');
    expect(css).toMatch(/--om-color-action-primary-bg:\s*var\(--om-color-fronz-700\)/);
    const editorial = read('packages/tokens/dist/css/theme-editorial.css');
    expect(editorial).toMatch(/--om-color-action-primary-bg:\s*var\(--om-color-oxblood-700\)/);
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
