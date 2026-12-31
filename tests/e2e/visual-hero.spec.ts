import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, settle } from './helpers';

// Visual regression for the mobile hero and the compact card (Proposed layout).
// Baselines: tests/e2e/__screenshots__/visual-hero.spec.ts/{platform}. Update deliberately.
const url = 'http://localhost:4175/hero-mobile.html';

for (const width of [320, 390]) {
  for (const mode of ['light', 'dark'] as const) {
    test(`visual: mobile hero and compact card at ${width}px ${mode}`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(url);
        await page.evaluate((m) => (document.documentElement.dataset.mode = m), mode);
        await settle(page);
        await expect(page).toHaveScreenshot(`hero-mobile-${width}-${mode}.png`, { fullPage: true });
      } finally {
        await page.close();
      }
    });
  }
}

test.describe('mobile hero actions and compact card (behaviour)', () => {
  test('one, two and three actions never leave an empty column', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
    try {
      await page.goto(url);
      const rows = await page.evaluate(() =>
        [...document.querySelectorAll('.om-hero')].map((hero) => {
          const copy = hero.querySelector('.om-hero__copy')!.getBoundingClientRect().width;
          return [...hero.querySelectorAll('.om-hero__actions > *')].map((a) => {
            const r = a.getBoundingClientRect();
            return {
              top: Math.round(r.top),
              full: Math.abs(r.width - copy) <= 1,
              half: r.width < copy,
            };
          });
        }),
      );
      const [three, two, one] = rows;
      expect(three![0]!.full).toBe(true);
      expect(three![1]!.top).toBe(three![2]!.top);
      expect(three![1]!.half && three![2]!.half).toBe(true);
      expect(two![0]!.full && two![1]!.full).toBe(true);
      expect(one![0]!.full).toBe(true);
    } finally {
      await page.close();
    }
  });

  test('the portrait is above the copy, after it in the DOM, and neither linked nor focusable', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 } });
    try {
      await page.goto(url);
      const m = await page.evaluate(() => {
        const hero = document.querySelector('.om-hero')!;
        const copy = hero.querySelector('.om-hero__copy')!;
        const portrait = hero.querySelector('.om-hero__portrait')!;
        return {
          above: portrait.getBoundingClientRect().bottom <= copy.getBoundingClientRect().top + 1,
          width: portrait.getBoundingClientRect().width,
          domAfter: !!(copy.compareDocumentPosition(portrait) & Node.DOCUMENT_POSITION_FOLLOWING),
          focusable: portrait.querySelectorAll('a, button, [tabindex]').length,
        };
      });
      expect(m.above).toBe(true);
      expect(m.width).toBe(128);
      expect(m.domAfter).toBe(true);
      expect(m.focusable).toBe(0);
    } finally {
      await page.close();
    }
  });

  test('from md the hero is unchanged: actions in a row, portrait beside the copy', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    try {
      await page.goto(url);
      const m = await page.evaluate(() => {
        const hero = document.querySelector('.om-hero')!;
        const copy = hero.querySelector('.om-hero__copy')!.getBoundingClientRect();
        const portrait = hero.querySelector('.om-hero__portrait')!.getBoundingClientRect();
        const a = [...hero.querySelectorAll('.om-hero__actions > *')].map(
          (e) => e.getBoundingClientRect().top,
        );
        return { beside: portrait.left >= copy.right - 1, sameRow: a.every((t) => t === a[0]) };
      });
      expect(m.beside).toBe(true);
      expect(m.sameRow).toBe(true);
    } finally {
      await page.close();
    }
  });

  test('the compact card uses space tokens and has no child margins', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(url);
    const m = await page.evaluate(() => {
      const card = document.querySelector('.om-card--compact')!;
      const cs = getComputedStyle(card);
      const root = getComputedStyle(document.documentElement);
      return {
        padding: cs.paddingTop,
        gap: cs.rowGap,
        space3: root.getPropertyValue('--om-space-3').trim(),
        space2: root.getPropertyValue('--om-space-2').trim(),
        margins: [...card.children].map((c) => getComputedStyle(c).marginBlock),
      };
    });
    expect(m.padding).toBe(m.space3);
    expect(m.gap).toBe(m.space2);
    for (const margin of m.margins) expect(margin).toBe('0px');
  });

  for (const mode of ['light', 'dark']) {
    test(`axe: hero and compact card at 320px ${mode}`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 900 });
      await page.goto(url);
      await page.evaluate((m) => (document.documentElement.dataset.mode = m), mode);
      await settle(page);
      await expectNoAxeViolations(page, `hero-mobile ${mode}`);
    });
  }
});
