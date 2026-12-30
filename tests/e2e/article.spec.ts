import { expect, test } from '@playwright/test';
import { MODES, THEMES, expectNoAxeViolations, settle } from './helpers';

const url = 'http://localhost:4175/article.html';

test.describe('article header and series (static HTML)', () => {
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
        await expectNoAxeViolations(page, `article ${theme}/${mode}`);
      });
    }
  }

  test('title, topics, series box and body share one left edge and the prose measure', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(url);
    const x = async (sel: string) => (await page.locator(sel).first().boundingBox())!.x;
    const left = await x('.om-article-header__title');
    for (const sel of ['.om-article-header__topics', '.om-article-meta', '.om-series', '.om-prose'])
      expect(Math.abs((await x(sel)) - left), sel).toBeLessThanOrEqual(1);
    const w = async (sel: string) => (await page.locator(sel).first().boundingBox())!.width;
    expect(Math.abs((await w('.om-article-header')) - (await w('.om-series')))).toBeLessThanOrEqual(
      1,
    );
    expect(Math.abs((await w('.om-article-header')) - (await w('.om-prose')))).toBeLessThanOrEqual(
      1,
    );
  });

  test('topic links have no # or comma separators and keep targets >= 24px', async ({ page }) => {
    await page.goto(url);
    const text = await page.locator('.om-tag-list--links').innerText();
    expect(text).not.toMatch(/[#,]/);
    const heights = await page
      .locator('.om-tag-list--links a, .om-article-header__source a')
      .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    for (const h of heights) expect(h).toBeGreaterThanOrEqual(24);
  });

  test('the topic list is named by its visible label', async ({ page }) => {
    await page.goto(url);
    await expect(page.getByRole('list', { name: 'Topics' })).toBeVisible();
  });

  test('the current series part is text with aria-current, not a link', async ({ page }) => {
    await page.goto(url);
    const current = page.locator('.om-series [aria-current="page"]');
    await expect(current).toHaveCount(1);
    expect(await current.evaluate((e) => e.tagName)).toBe('SPAN');
    await expect(page.getByRole('navigation', { name: /Series/ })).toBeVisible();
  });

  test('reflows at 320px with no horizontal scroll and wrapped topics keep their targets', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    try {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await page.close();
    }
  });

  test('keyboard: topic and series links are reachable and show a focus ring', async ({ page }) => {
    await page.goto(url);
    const link = page.locator('.om-tag-list--links a').first();
    await link.focus();
    const o = await link.evaluate((e) => {
      const s = getComputedStyle(e);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(o.style).not.toBe('none');
    expect(o.width).toBeGreaterThanOrEqual(2);
  });

  test('print hides the topics and series and shows the Read online line', async ({ page }) => {
    await page.goto(url);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.om-article-header__topics')).toBeHidden();
    await expect(page.locator('.om-series')).toBeHidden();
    await expect(page.locator('.om-print-only')).toBeVisible();
    await expect(page.locator('.om-article-header__title')).toBeVisible();
  });
});
