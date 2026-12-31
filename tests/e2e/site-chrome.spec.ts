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

  test('the hero portrait sits beside the copy from 48rem and above it on mobile', async ({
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
        if (!beside) {
          expect(portrait!.width).toBeLessThanOrEqual(160);
          expect(portrait!.y + portrait!.height).toBeLessThanOrEqual(copy!.y + 1);
        }
      } finally {
        await page.close();
      }
    }
  });

  for (const width of [390, 1280]) {
    for (const mode of ['light', 'dark']) {
      test(`link tiles: equal widths, even gaps and no overflow at ${width}px ${mode}`, async ({
        browser,
      }) => {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        try {
          await page.goto(url);
          await page.evaluate((m) => (document.documentElement.dataset.mode = m), mode);
          const tiles = page.locator('.om-link-list--tiles');
          await tiles.scrollIntoViewIfNeeded();
          const boxes = await tiles
            .locator('.om-link-list__link')
            .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON()));
          expect(boxes.length).toBeGreaterThanOrEqual(4);
          for (const b of boxes) expect(Math.abs(b.width - boxes[0].width)).toBeLessThanOrEqual(1);
          const gap = await tiles.evaluate((el) => parseFloat(getComputedStyle(el).columnGap));
          for (let i = 1; i < boxes.length; i++) {
            const sameRow = Math.abs(boxes[i].top - boxes[i - 1].top) < 2;
            if (sameRow)
              expect(Math.abs(boxes[i].left - boxes[i - 1].right - gap)).toBeLessThanOrEqual(1);
          }
          const li = await tiles.locator('li').first().boundingBox();
          expect(Math.abs(boxes[0].width - li!.width)).toBeLessThanOrEqual(1);
          expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
        } finally {
          await page.close();
        }
      });
    }
  }

  test('the whole tile is the link target and shows a focus ring', async ({ page }) => {
    await page.goto(url);
    const link = page.locator('.om-link-list--tiles .om-link-list__link').nth(2);
    const box = await link.boundingBox();
    const li = await link.locator('xpath=..').boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(li!.width - 1);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await link.focus();
    const o = await link.evaluate((e) => {
      const s = getComputedStyle(e);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(o.style).not.toBe('none');
    expect(o.width).toBeGreaterThanOrEqual(2);
  });

  for (const width of [390, 1280]) {
    test(`a first section adds one section gap above its title at ${width}px`, async ({
      browser,
    }) => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        await page.goto(url);
        // Make a section the first child of main, directly and inside a container.
        for (const wrap of [false, true]) {
          await page.evaluate((w) => {
            const main = document.querySelector('.om-shell__main')!;
            const sec = document.createElement('section');
            sec.className = 'om-section';
            sec.id = 'first-section';
            sec.innerHTML = '<h1 class="om-section__title" id="first-title">Page title</h1>';
            main.replaceChildren();
            if (w) {
              const c = document.createElement('div');
              c.className = 'om-container';
              c.append(sec);
              main.append(c);
            } else main.append(sec);
          }, wrap);
          const m = await page.evaluate(() => {
            const main = document.querySelector('.om-shell__main')!;
            const title = document.querySelector('#first-title')!.getBoundingClientRect();
            return {
              mainPad: parseFloat(getComputedStyle(main).paddingBlockStart),
              sectionPad: parseFloat(
                getComputedStyle(document.querySelector('#first-section')!).paddingBlockStart,
              ),
              gap: title.top - main.getBoundingClientRect().top,
            };
          });
          // One section gap: the shell adds nothing, the section's own padding is all there is.
          expect(m.mainPad, `wrap=${wrap}`).toBe(0);
          expect(m.sectionPad, `wrap=${wrap}`).toBeGreaterThanOrEqual(48);
          expect(Math.abs(m.gap - m.sectionPad), `wrap=${wrap}`).toBeLessThanOrEqual(1);
        }
      } finally {
        await page.close();
      }
    });
  }

  test('icon-only links are square 44px targets with a centered 20px icon', async ({ page }) => {
    await page.goto(url);
    const links = page.locator('.om-link-list--icons .om-link-list__link');
    expect(await links.count()).toBeGreaterThanOrEqual(2);
    for (const m of await links.evaluateAll((els) =>
      els.map((e) => {
        const r = e.getBoundingClientRect();
        const i = e.querySelector('svg')!.getBoundingClientRect();
        return {
          w: r.width,
          h: r.height,
          icon: [i.width, i.height],
          dx: i.left + i.width / 2 - (r.left + r.width / 2),
          dy: i.top + i.height / 2 - (r.top + r.height / 2),
        };
      }),
    )) {
      expect([m.w, m.h]).toEqual([44, 44]);
      expect(m.icon).toEqual([20, 20]);
      expect(Math.abs(m.dx)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.dy)).toBeLessThanOrEqual(1);
    }
  });

  test('footer: support link and copyright share a text baseline from md', async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    try {
      await page.goto(url);
      const baselines = await page.evaluate(() =>
        ['.om-site-footer__support', '.om-site-footer__legal'].map((sel) => {
          const el = document.querySelector(sel)!;
          const probe = document.createElement('span');
          probe.style.cssText = 'display:inline-block;width:0;height:0';
          (el.querySelector('a') ?? el).append(probe);
          const bottom = probe.getBoundingClientRect().bottom;
          probe.remove();
          return bottom;
        }),
      );
      expect(Math.abs(baselines[0]! - baselines[1]!)).toBeLessThanOrEqual(1);
    } finally {
      await page.close();
    }
  });

  test('a long brand does not push the Menu button to its own row at 320px', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    try {
      await page.goto(url);
      await expect(page.locator('.om-site-header')).toHaveAttribute('data-enhanced', '');
      await page.evaluate(() => {
        document.querySelector('.om-site-header__brand')!.firstChild!.textContent =
          'Tyler La Fronz Platform Engineering Studio ';
      });
      const m = await page.evaluate(() => {
        const brand = document.querySelector('.om-site-header__brand')!.getBoundingClientRect();
        const toggle = document.querySelector('.om-site-header__toggle')!.getBoundingClientRect();
        return {
          toggleTop: toggle.top,
          brandBottom: brand.bottom,
          toggleRight: toggle.right,
          scrollWidth: document.documentElement.scrollWidth,
        };
      });
      expect(m.toggleTop).toBeLessThan(m.brandBottom);
      expect(m.toggleRight).toBeLessThanOrEqual(320);
      expect(m.scrollWidth).toBe(320);
    } finally {
      await page.close();
    }
  });

  test('mobile hero: first action spans, the rest share a row, and the DOM order keeps the heading first', async ({
    browser,
  }) => {
    for (const [width, mobile] of [
      [390, true],
      [320, true],
      [1280, false],
    ] as const) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      try {
        await page.goto(url);
        await page.evaluate(() =>
          document
            .querySelector('.om-hero__actions')!
            .insertAdjacentHTML(
              'beforeend',
              '<a class="om-button om-button--secondary" href="#x">Email me</a>',
            ),
        );
        const m = await page.evaluate(() => {
          const copy = document.querySelector('.om-hero__copy')!;
          const portrait = document.querySelector('.om-hero__portrait')!;
          const buttons = [...document.querySelectorAll('.om-hero__actions > .om-button')].map(
            (b) => b.getBoundingClientRect(),
          );
          return {
            copyWidth: copy.getBoundingClientRect().width,
            widths: buttons.map((b) => b.width),
            tops: buttons.map((b) => b.top),
            portraitAfterInDom: !!(
              copy.compareDocumentPosition(portrait) & Node.DOCUMENT_POSITION_FOLLOWING
            ),
            scrollWidth: document.documentElement.scrollWidth,
          };
        });
        expect(m.portraitAfterInDom).toBe(true);
        expect(m.scrollWidth).toBe(width);
        if (mobile) {
          // View resume spans; Download PDF and Email me share the next row at half width.
          expect(Math.abs(m.widths[0]! - m.copyWidth)).toBeLessThanOrEqual(1);
          expect(m.tops[1]).toBe(m.tops[2]);
          expect(m.tops[1]!).toBeGreaterThan(m.tops[0]!);
          expect(Math.abs(m.widths[1]! - m.widths[2]!)).toBeLessThanOrEqual(1);
          expect(m.widths[1]!).toBeLessThan(m.copyWidth);
        } else {
          expect(m.tops[0]).toBe(m.tops[1]);
        }
      } finally {
        await page.close();
      }
    }
  });
});
