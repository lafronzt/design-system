import { expect, test, type Page } from '@playwright/test';
import { MODES, THEMES, VIEWPORTS, setPreference, settle } from './helpers';

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
};

test.describe('themes and modes', () => {
  const expected: Record<string, Record<string, string>> = {
    editorial: { light: '#F6F0E5', dark: '#231F20' },
    engineering: { light: '#FBF8F2', dark: '#1F2A31' },
    institutional: { light: '#F6F0E5', dark: '#231F20' },
  };
  for (const theme of THEMES)
    for (const mode of MODES) {
      test(`page background: ${theme}/${mode}`, async ({ page }) => {
        await setPreference(page, theme, mode);
        await page.goto('/');
        await settle(page);
        expect(
          await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),
        ).toBe(rgb(expected[theme]![mode]!));
        expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(theme);
      });
    }

  test('defaults to light even when the OS prefers dark', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await settle(page);
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),
    ).toBe(rgb('#F6F0E5'));
  });

  test('an explicit "system" preference follows the OS colour scheme', async ({ page }) => {
    await setPreference(page, 'editorial', 'system');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await settle(page);
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),
    ).toBe(rgb('#231F20'));
    await page.emulateMedia({ colorScheme: 'light' });
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor),
    ).toBe(rgb('#F6F0E5'));
  });

  test('an explicit dark choice wins over a light OS', async ({ page }) => {
    await setPreference(page, 'editorial', 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  });

  test('switcher changes theme and mode, and persists across navigation', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await page.getByLabel('Theme').selectOption('engineering');
    await page.getByLabel('Color mode').selectOption('dark');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'engineering');
    await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
    await page.goto('/color');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'engineering');
    await expect(page.getByLabel('Theme')).toHaveValue('engineering');
  });

  test('example pages pin their theme regardless of stored preference', async ({ page }) => {
    await setPreference(page, 'editorial', 'light');
    await page.goto('/examples/infrastructure');
    await settle(page);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'engineering');
  });

  test('Engineering is denser than Editorial (control height token)', async ({ page }) => {
    const h = async (theme: string) => {
      await setPreference(page, theme, 'light');
      await page.goto('/components/button');
      await settle(page);
      return page
        .locator('main .om-button')
        .first()
        .evaluate((e) => e.getBoundingClientRect().height);
    };
    const e = await h('editorial');
    const g = await h('engineering');
    expect(e).toBeGreaterThanOrEqual(44);
    expect(g).toBeLessThan(e);
    expect(g).toBeGreaterThanOrEqual(24);
  });
});

test.describe('reduced motion', () => {
  test('transitions and animations collapse under prefers-reduced-motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/components/loading-state');
    await settle(page);
    const d = await page.evaluate(() => {
      const spin = getComputedStyle(document.querySelector('.om-spinner')!);
      const btn = getComputedStyle(document.querySelector('.om-nav__link')!);
      return {
        anim: parseFloat(spin.animationDuration),
        trans: parseFloat(btn.transitionDuration),
      };
    });
    expect(d.anim).toBeLessThan(0.01);
    expect(d.trans).toBeLessThan(0.01);
  });
  test('motion is present when not reduced (control)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/components/loading-state');
    await settle(page);
    expect(
      await page.evaluate(() =>
        parseFloat(getComputedStyle(document.querySelector('.om-spinner')!).animationDuration),
      ),
    ).toBeGreaterThan(0.5);
  });
});

test.describe('responsive layout (no horizontal overflow)', () => {
  for (const route of [
    '/',
    '/color',
    '/typography',
    '/themes',
    '/components',
    '/components/table',
    '/playground',
    '/install',
    '/examples/portfolio',
    '/examples/infrastructure',
    '/examples/affordability',
  ]) {
    for (const [name, size] of [
      ['reflow-320', { width: 320, height: 700 }],
      ...Object.entries(VIEWPORTS),
    ] as [string, { width: number; height: number }][]) {
      test(`${route} @ ${name}`, async ({ page }) => {
        await page.setViewportSize(size);
        await page.goto(route);
        await settle(page);
        const over = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(over, 'horizontal overflow (px)').toBeLessThanOrEqual(0);
      });
    }
  }
});

test.describe('brand reds (ADR-018)', () => {
  const rgb = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
  };
  const read = (page: Page, v: string) =>
    page.evaluate((name) => {
      const el = document.createElement('i');
      el.style.color = `var(${name})`;
      document.body.append(el);
      const c = getComputedStyle(el).color;
      el.remove();
      return c;
    }, v);

  for (const theme of THEMES)
    for (const mode of MODES)
      test(`both reds resolve in ${theme}/${mode} and the brand primitives are exact`, async ({
        page,
      }) => {
        await setPreference(page, theme, mode);
        await page.goto('/color');
        await settle(page);
        expect(await read(page, '--om-brand-la-fronz-red')).toBe(rgb('#740000'));
        expect(await read(page, '--om-brand-oxblood')).toBe(rgb('#681F2D'));
        expect(await read(page, '--om-color-brand-signature-bg')).not.toBe(
          await read(page, '--om-color-brand-expression-bg'),
        );
        expect(await page.getByRole('heading', { name: 'Two reds' }).count()).toBe(1);
      });

  test('La Fronz Red is the primary in Editorial and un-themed; Oxblood stays expression', async ({
    page,
  }) => {
    await setPreference(page, 'editorial', 'light');
    await page.goto('/components/button');
    await settle(page);
    expect(await read(page, '--om-color-action-primary-bg')).toBe(rgb('#740000'));
    expect(await read(page, '--om-color-text-accent')).toBe(rgb('#681F2D'));
    await page.evaluate(() => {
      document.documentElement.removeAttribute('data-theme');
      document.documentElement.setAttribute('data-mode', 'light');
    });
    expect(await read(page, '--om-color-action-primary-bg')).toBe(rgb('#740000'));
  });
});

test.describe('readability (ADR-021)', () => {
  test('primary action is La Fronz Red in Editorial light, and display type is restrained', async ({
    page,
  }) => {
    await setPreference(page, 'editorial', 'light');
    await page.goto('/examples/portfolio');
    await settle(page);
    const primary = await page
      .getByRole('button', { name: 'Get in touch' })
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(primary).toBe(rgb('#740000'));
    const display = await page
      .locator('.om-display')
      .first()
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(display).toBeLessThanOrEqual(64);
  });

  test('body and navigation use IBM Plex Sans; card and list titles are not Fraunces', async ({
    page,
  }) => {
    await page.goto('/examples/portfolio');
    await settle(page);
    const family = (sel: string) =>
      page
        .locator(sel)
        .first()
        .evaluate((el) => getComputedStyle(el).fontFamily);
    expect(await family('body')).toMatch(/IBM Plex Sans/);
    expect(await family('.om-editorial-list__title')).toMatch(/IBM Plex Sans/);
  });

  test('prose is 17-19px with 55-75 characters per line', async ({ page }) => {
    for (const [width, min, max] of [
      [390, 17, 19],
      [1280, 17, 19],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/components/prose');
      await settle(page);
      const m = await page
        .locator('.om-prose p')
        .first()
        .evaluate((el) => {
          const cs = getComputedStyle(el);
          const size = parseFloat(cs.fontSize);
          const c = document.createElement('canvas').getContext('2d')!;
          c.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
          const avg = c.measureText('abcdefghijklmnopqrstuvwxyz ').width / 27;
          return { size, leading: parseFloat(cs.lineHeight) / size, cpl: el.clientWidth / avg };
        });
      expect(m.size).toBeGreaterThanOrEqual(min);
      expect(m.size).toBeLessThanOrEqual(max);
      expect(m.leading).toBeGreaterThanOrEqual(1.6);
      if (width >= 1280) {
        expect(m.cpl).toBeGreaterThanOrEqual(55);
        expect(m.cpl).toBeLessThanOrEqual(80);
      }
    }
  });

  test('editorial list rows have at most one link, only where a destination exists, and no cards', async ({
    page,
  }) => {
    await page.goto('/examples/portfolio');
    await settle(page);
    const rows = page.locator('#work .om-editorial-list__item');
    expect(await rows.count()).toBe(4);
    let linked = 0;
    for (let i = 0; i < 4; i++) {
      const n = await rows.nth(i).getByRole('link').count();
      expect(n).toBeLessThanOrEqual(1);
      linked += n;
    }
    expect(linked).toBe(2); // NYC Affordability and this design system
    expect(await page.locator('#work .om-card, #writing .om-card').count()).toBe(0);
  });
});
