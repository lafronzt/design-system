import { test, expect } from '@playwright/test';
import { VIEWPORTS, setPreference, settle } from './helpers';

// Visual regression. Baselines live in tests/e2e/__screenshots__; update deliberately with `pnpm test:e2e:update`.
const shots: {
  name: string;
  route: string;
  theme: string;
  mode: 'light' | 'dark';
  vp: keyof typeof VIEWPORTS;
  full?: boolean;
}[] = [
  {
    name: 'home-editorial-light-desktop',
    route: '/',
    theme: 'editorial',
    mode: 'light',
    vp: 'desktop',
  },
  {
    name: 'home-editorial-dark-desktop',
    route: '/',
    theme: 'editorial',
    mode: 'dark',
    vp: 'desktop',
  },
  {
    name: 'home-editorial-light-mobile',
    route: '/',
    theme: 'editorial',
    mode: 'light',
    vp: 'mobile',
  },
  {
    name: 'themes-engineering-dark-desktop',
    route: '/themes',
    theme: 'engineering',
    mode: 'dark',
    vp: 'desktop',
  },
  {
    name: 'components-button-institutional-light-tablet',
    route: '/components/button',
    theme: 'institutional',
    mode: 'light',
    vp: 'tablet',
  },
  {
    name: 'typography-editorial-light-desktop',
    route: '/typography',
    theme: 'editorial',
    mode: 'light',
    vp: 'desktop',
  },
  {
    name: 'example-portfolio-light-desktop',
    route: '/examples/portfolio',
    theme: 'editorial',
    mode: 'light',
    vp: 'desktop',
  },
  {
    name: 'example-infrastructure-dark-desktop',
    route: '/examples/infrastructure',
    theme: 'engineering',
    mode: 'dark',
    vp: 'desktop',
  },
  {
    name: 'example-affordability-light-desktop',
    route: '/examples/affordability',
    theme: 'institutional',
    mode: 'light',
    vp: 'desktop',
  },
  {
    name: 'example-affordability-dark-mobile',
    route: '/examples/affordability',
    theme: 'institutional',
    mode: 'dark',
    vp: 'mobile',
  },
];

test('home headline keeps whole words at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  await settle(page);
  const wrapped = await page.locator('#hero > span').evaluateAll((clauses) =>
    clauses.flatMap((clause) => {
      const text = clause.firstChild!;
      return [...(text.textContent ?? '').matchAll(/\S+/g)].flatMap((word) => {
        const range = document.createRange();
        range.setStart(text, word.index);
        range.setEnd(text, word.index + word[0].length);
        return range.getClientRects().length > 1 ? [word[0]] : [];
      });
    }),
  );
  expect(wrapped).toEqual([]);
});

for (const s of shots) {
  test(`visual: ${s.name}`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS[s.vp]);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await setPreference(page, s.theme, s.mode);
    await page.goto(s.route);
    await settle(page);
    await expect(page).toHaveScreenshot(`${s.name}.png`, { fullPage: false });
  });
}
