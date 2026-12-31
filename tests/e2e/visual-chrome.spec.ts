import { expect, test, type Page } from '@playwright/test';
import { settle } from './helpers';

// Visual regression for the stacked mobile menu (current page = inline-start accent bar).
// Baselines: tests/e2e/__screenshots__/visual-chrome.spec.ts/{platform}.
const url = 'http://localhost:4175/site-chrome.html';

for (const mode of ['light', 'dark'] as const) {
  test(`visual: open mobile menu at 390px ${mode}`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 520 } });
    try {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(url);
      await page.evaluate((m) => (document.documentElement.dataset.mode = m), mode);
      await page.getByRole('button', { name: /menu/i }).click();
      await settle(page);
      await expect(page).toHaveScreenshot(`menu-open-390-${mode}.png`);
    } finally {
      await page.close();
    }
  });
}

test.describe('current page indicator', () => {
  const border = (page: Page) =>
    page.evaluate(() => {
      const s = getComputedStyle(document.querySelector('.om-nav__link[aria-current="page"]')!);
      return {
        start: parseFloat(s.borderInlineStartWidth),
        startColor: s.borderInlineStartColor,
        end: parseFloat(s.borderBlockEndWidth),
        endColor: s.borderBlockEndColor,
        transparentStart: s.borderInlineStartColor === 'rgba(0, 0, 0, 0)',
      };
    });

  test('in the stacked menu it is an inline-start bar with no bottom rule', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
    try {
      await page.goto(url);
      await page.getByRole('button', { name: /menu/i }).click();
      const b = await border(page);
      expect(b.start).toBeGreaterThanOrEqual(2);
      expect(b.transparentStart).toBe(false);
      expect(b.end).toBe(0);
    } finally {
      await page.close();
    }
  });

  test('at 1280px it stays an underline with no inline-start bar', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    try {
      await page.goto(url);
      const b = await border(page);
      expect(b.end).toBeGreaterThanOrEqual(2);
      expect(b.endColor).not.toBe('rgba(0, 0, 0, 0)');
      expect(b.start).toBe(0);
    } finally {
      await page.close();
    }
  });

  test('without JavaScript the two-row header keeps its underline', async ({ browser }) => {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 800 },
    });
    try {
      await page.goto(url);
      const b = await border(page);
      expect(b.end).toBeGreaterThanOrEqual(2);
      expect(b.start).toBe(0);
    } finally {
      await page.close();
    }
  });
});
