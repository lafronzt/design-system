import { expect, test } from '@playwright/test';
import { MODES, THEMES, expectNoAxeViolations, settle } from './helpers';

const url = 'http://localhost:4175/site-chrome.html';

test.describe('site chrome (static HTML)', () => {
  for (const theme of THEMES) {
    for (const mode of MODES) {
      test(`axe: ${theme}/${mode}`, async ({ page }) => {
        await page.goto(url);
        await page.evaluate(
          ([t, m]) => {
            document.documentElement.dataset.theme = t;
            document.documentElement.dataset.mode = m;
          },
          [theme, mode],
        );
        await settle(page);
        await expectNoAxeViolations(page, `site chrome ${theme}/${mode}`);
      });
    }
  }

  test('without JavaScript every link is visible, the toggle is hidden and the page reflows at 320px', async ({
    browser,
  }) => {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 320, height: 800 },
    });
    try {
      await page.goto(url);
      await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
      for (const name of ['Home', 'About', 'Resume', 'Projects', 'Lab', 'Writing', 'Series'])
        await expect(
          page
            .getByRole('navigation', { name: 'Main navigation' })
            .getByRole('link', { name, exact: true }),
        ).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await page.close();
    }
  });

  test('enhanced narrow header is one compact row; the toggle opens, Escape closes and restores focus', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 800 } });
    try {
      await page.goto(url);
      const header = page.locator('.om-site-header');
      const toggle = page.getByRole('button', { name: 'Menu' });
      await expect(toggle).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      const closed = await header.boundingBox();
      expect(closed!.height).toBeLessThanOrEqual(72);
      await expect(page.getByRole('link', { name: 'Series', exact: true })).toBeHidden();

      await toggle.focus();
      await page.keyboard.press('Enter');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(page.getByRole('link', { name: 'Series', exact: true })).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: 'Home', exact: true })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    } finally {
      await page.close();
    }
  });

  test('desktop header shows every link with no toggle at 1280px and stays one compact row', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    try {
      await page.goto(url);
      await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
      await expect(page.getByRole('link', { name: 'Series', exact: true })).toBeVisible();
      const box = await page.locator('.om-site-header').boundingBox();
      expect(box!.height).toBeLessThanOrEqual(80);
    } finally {
      await page.close();
    }
  });

  test('targets are at least 24px and rel="me" is preserved', async ({ page }) => {
    await page.goto(url);
    await settle(page);
    const small = await page
      .locator('.om-site-header a, .om-site-footer a, .om-link-list a, .om-entry-card a')
      .evaluateAll((els) =>
        els
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0 && r.height < 24 && r.width < 24),
      );
    expect(small).toEqual([]);
    expect(await page.locator('a[rel~="me"]').count()).toBeGreaterThanOrEqual(3);
  });

  test('site chrome is hidden in print and the hero portrait is omitted', async ({ page }) => {
    await page.goto(url);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.om-site-header')).toBeHidden();
    await expect(page.locator('.om-site-footer')).toBeHidden();
    await expect(page.locator('.om-hero__portrait')).toBeHidden();
  });

  test('the hero portrait sits beside the copy from 48rem and below it on mobile', async ({
    browser,
  }) => {
    for (const [width, beside] of [
      [1280, true],
      [390, false],
    ] as const) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        await page.goto(url);
        const copy = await page.locator('.om-hero__copy').boundingBox();
        const portrait = await page.locator('.om-hero__portrait').boundingBox();
        expect(portrait!.x > copy!.x + copy!.width - 1).toBe(beside);
        if (!beside) expect(portrait!.width).toBeLessThanOrEqual(160);
      } finally {
        await page.close();
      }
    }
  });
});
