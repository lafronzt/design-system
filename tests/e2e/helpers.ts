import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

export const THEMES = ['editorial', 'engineering', 'institutional'] as const;
export const MODES = ['light', 'dark'] as const;
export const VIEWPORTS = {
  mobile: { width: 375, height: 800 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 900 },
} as const;

/** Every built docs route, derived from the build output so new pages are tested automatically. */
export function allRoutes(): string[] {
  const root = resolve(import.meta.dirname, '../../apps/docs/dist');
  const out: string[] = [];
  const walk = (d: string) =>
    readdirSync(d).forEach((n) => {
      const p = join(d, n);
      if (statSync(p).isDirectory()) {
        if (!['_astro', '.prerender'].includes(n)) walk(p);
        return;
      }
      if (n.endsWith('.html') && n !== '404.html')
        out.push(
          '/' +
            relative(root, p)
              .replace(/\.html$/, '')
              .replace(/index$/, ''),
        );
    });
  walk(root);
  return out.map((r) => (r === '/' ? '/' : r.replace(/\/$/, ''))).sort();
}

/** Applies theme + mode before first paint via the same localStorage contract the site uses. */
export async function setPreference(page: Page, theme: string, mode: 'light' | 'dark' | 'system') {
  await page.addInitScript(
    ([t, m]) => localStorage.setItem('om-preference', JSON.stringify({ theme: t, mode: m })),
    [theme, mode],
  );
}

export async function expectNoAxeViolations(page: Page, label: string) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
    .analyze();
  const summary = results.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(' '))
        .join('\n    ')}`,
  );
  expect(summary, `${label}\n${summary.join('\n')}`).toEqual([]);
}

export async function settle(page: Page) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
}
