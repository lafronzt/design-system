import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { MODES, THEMES, expectNoAxeViolations, settle } from './helpers';

const url = 'http://localhost:4175/site-content.html';

test.describe('content patterns (static HTML)', () => {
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
        await expectNoAxeViolations(page, `content ${theme}/${mode}`);
      });
    }
  }

  test('reflows at 320px with no horizontal scroll and stacks the side description list', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    try {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const side = page.locator('.om-dl--side .om-dl__item').first();
      const term = await side.locator('dt').boundingBox();
      const description = await side.locator('dd').boundingBox();
      expect(description!.y).toBeGreaterThan(term!.y);
    } finally {
      await page.close();
    }
  });

  test('the side description list puts the term beside the description from sm', async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    try {
      await page.goto(url);
      const side = page.locator('.om-dl--side .om-dl__item').first();
      const term = await side.locator('dt').boundingBox();
      const description = await side.locator('dd').boundingBox();
      expect(description!.x).toBeGreaterThan(term!.x + term!.width - 1);
    } finally {
      await page.close();
    }
  });

  test('a card link is one tab stop with one focus ring and no nested interactive elements', async ({
    page,
  }) => {
    await page.goto(url);
    const card = page.locator('a.om-card--link').first();
    expect(await card.locator('a, button, input, select, textarea').count()).toBe(0);
    await card.focus();
    const outline = await card.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
    });
    expect(outline.style).not.toBe('none');
    expect(outline.width).toBeGreaterThanOrEqual(2);
    await card.hover();
    expect(
      await card
        .locator('.om-card__title')
        .evaluate((el) => getComputedStyle(el).textDecorationLine),
    ).toContain('underline');
  });

  test('stacked media items keep clear space between actions and the next title', async ({
    page,
  }) => {
    await page.goto(url);
    const items = page.locator('.om-media');
    const first = await items.nth(0).boundingBox();
    const actions = await items.nth(0).locator('.om-media__actions').boundingBox();
    const secondTitle = await items.nth(1).locator('.om-media__title').boundingBox();
    expect(secondTitle!.y - (actions!.y + actions!.height)).toBeGreaterThanOrEqual(16);
    expect(first!.y + first!.height).toBeLessThanOrEqual(secondTitle!.y);
  });

  test('targets are at least 24px', async ({ page }) => {
    await page.goto(url);
    await settle(page);
    const small = await page
      .locator('.om-media__actions a, .om-card--link, .om-editorial-list__org a')
      .evaluateAll((els) =>
        els
          .map((el) => el.getBoundingClientRect())
          .filter((r) => r.width > 0 && r.height > 0 && r.height < 24),
      );
    expect(small).toEqual([]);
  });

  test('the dated list logo is one text line tall and uses the text colour', async ({ page }) => {
    await page.goto(url);
    const m = await page
      .locator('.om-editorial-list__logo')
      .first()
      .evaluate((el) => {
        const svg = el.querySelector('svg')!;
        const org = el.closest('.om-editorial-list__org')!;
        return {
          height: el.getBoundingClientRect().height,
          lineHeight: parseFloat(getComputedStyle(org).lineHeight),
          fill: getComputedStyle(svg).fill,
          color: getComputedStyle(el).color,
        };
      });
    expect(Math.abs(m.height - m.lineHeight)).toBeLessThanOrEqual(1);
    expect(m.fill).toBe(m.color);
  });

  test('print: dated entries, skills and the print header make one readable column of text', async ({
    page,
  }) => {
    await page.goto(url);
    await settle(page);
    await page.emulateMedia({ media: 'print' });
    await expect(page.locator('.om-print-header')).toBeVisible();
    await expect(page.locator('.om-editorial-list__logo').first()).toBeHidden();
    await expect(page.locator('.om-skill-grid__icon').first()).toBeHidden();
    await expect(
      page.locator('.om-editorial-list--dated .om-editorial-list__meta').first(),
    ).toBeHidden();
    await expect(page.locator('.om-editorial-list--compact')).toBeHidden();

    const pdf = await page.pdf({ format: 'Letter' });
    const dir = mkdtempSync(join(tmpdir(), 'om-pdf-'));
    const file = join(dir, 'content.pdf');
    writeFileSync(file, pdf);
    const info = execFileSync('pdfinfo', [file]).toString();
    expect(Number(/Pages:\s+(\d+)/.exec(info)![1])).toBeLessThanOrEqual(2);
    const text = execFileSync('pdftotext', ['-layout', file, '-']).toString();
    expect(text.indexOf('Tyler La Fronz')).toBeGreaterThanOrEqual(0);
    expect(text).toMatch(/Senior Platform Engineer \| Mar 2021 - Present/);
    expect(text).toMatch(/Infrastructure Engineer \| Jun 2017 - Feb 2021/);
    expect(text).toMatch(/Professional Cloud Architect\s+Renewed \| May 2022 - May 2026/);
    expect(text).toMatch(/Go\s+·\s+Python\s+·\s+TypeScript/);
    expect(text).toMatch(/Write the test first\s+·\s+Ship small changes\s+·\s+Review in the open/);
    expect(text.indexOf('Tyler La Fronz')).toBeLessThan(text.indexOf('Professional Experience'));
    expect(text).not.toContain('Latest writing');
  });

  // Colour helpers injected into the page (body is transparent, so resolve the real page surface).
  const ratioFn = `(a, b) => {
    const lum = (c) => {
      const m = c.match(/[\\d.]+/g).map(Number).slice(0, 3).map((v) => {
        v /= 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
    };
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  }`;
  const surfacesFn = `() => {
    const probe = document.createElement('div');
    document.body.append(probe);
    const bg = (v) => {
      probe.style.backgroundColor = 'var(' + v + ')';
      return getComputedStyle(probe).backgroundColor;
    };
    const out = { page: bg('--om-color-surface-page'), raised: bg('--om-color-surface-raised') };
    probe.remove();
    return out;
  }`;

  for (const theme of THEMES) {
    for (const mode of MODES) {
      test(`clickable cards have a clearly visible edge (>= 3:1): ${theme}/${mode}`, async ({
        page,
      }) => {
        await page.goto(url);
        await page.evaluate(
          ([t, m]) => {
            document.documentElement.dataset.theme = t;
            document.documentElement.dataset.mode = m;
          },
          [theme, mode],
        );
        await settle(page);
        // Let any border-color transition finish before reading computed colours.
        await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
        const r = await page.evaluate(
          ([fn, sfn]) => {
            const ratio = eval(fn) as (a: string, b: string) => number;
            const surfaces = eval(sfn) as () => { page: string; raised: string };
            const card = document.querySelector('a.om-card--link')!;
            const cs = getComputedStyle(card);
            const body = surfaces().page;
            return {
              onPage: ratio(cs.borderTopColor, body),
              onCard: ratio(cs.borderTopColor, surfaces().raised),
            };
          },
          [ratioFn, surfacesFn],
        );
        expect(r.onPage).toBeGreaterThanOrEqual(3);
        expect(r.onCard).toBeGreaterThanOrEqual(3);
      });

      test(`neutral badges are quiet but keep 4.5:1 text: ${theme}/${mode}`, async ({ page }) => {
        await page.goto(url);
        await page.evaluate(
          ([t, m]) => {
            document.documentElement.dataset.theme = t;
            document.documentElement.dataset.mode = m;
          },
          [theme, mode],
        );
        await settle(page);
        // Let any border-color transition finish before reading computed colours.
        await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished)));
        const r = await page.evaluate(
          ([fn, sfn]) => {
            const ratio = eval(fn) as (a: string, b: string) => number;
            const surfaces = eval(sfn) as () => { page: string; raised: string };
            const el = document.querySelector('.om-badge')!;
            const cs = getComputedStyle(el);
            const page = surfaces().page;
            return {
              text: ratio(cs.color, cs.backgroundColor),
              borderOnFill: ratio(cs.borderTopColor, cs.backgroundColor),
              borderOnPage: ratio(cs.borderTopColor, page),
            };
          },
          [ratioFn, surfacesFn],
        );
        expect(r.text).toBeGreaterThanOrEqual(4.5);
        if (mode === 'dark') {
          // Quiet in dark: the border is no longer the bright default edge.
          expect(r.borderOnPage, JSON.stringify(r)).toBeLessThan(2.5);
        }
      });
    }
  }
});
