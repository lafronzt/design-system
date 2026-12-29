import { test } from '@playwright/test';
import {
  MODES,
  THEMES,
  VIEWPORTS,
  allRoutes,
  expectNoAxeViolations,
  setPreference,
  settle,
} from './helpers';

const routes = allRoutes();
const key = [
  '/',
  '/color',
  '/components/button',
  '/components/table',
  '/components/dialog',
  '/themes',
  '/playground',
  '/examples/portfolio',
  '/examples/infrastructure',
  '/examples/affordability',
];

// Every route, in the default theme, both modes, desktop.
for (const route of routes) {
  for (const mode of MODES) {
    test(`axe: ${route} · editorial/${mode} · desktop`, async ({ page }) => {
      await page.setViewportSize(VIEWPORTS.desktop);
      await setPreference(page, 'editorial', mode);
      await page.goto(route);
      await settle(page);
      await expectNoAxeViolations(page, `${route} editorial/${mode}`);
    });
  }
}

// Key routes across the full matrix: 3 themes × 2 modes × 3 viewports.
for (const route of key) {
  for (const theme of THEMES)
    for (const mode of MODES)
      for (const [vp, size] of Object.entries(VIEWPORTS)) {
        if (theme === 'editorial' && vp === 'desktop') continue; // covered above
        test(`axe matrix: ${route} · ${theme}/${mode} · ${vp}`, async ({ page }) => {
          await page.setViewportSize(size);
          await setPreference(page, theme, mode);
          await page.goto(route);
          await settle(page);
          await expectNoAxeViolations(page, `${route} ${theme}/${mode} ${vp}`);
        });
      }
}
