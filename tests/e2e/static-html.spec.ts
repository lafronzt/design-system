import { expect, test } from '@playwright/test';
import { MODES, THEMES, expectNoAxeViolations, settle } from './helpers';

const URL = 'http://localhost:4175/';

test.describe('core CSS consumed without React or a bundler', () => {
  test('page ships no framework scripts and styles apply', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (r) => {
      if (r.resourceType() === 'script') scripts.push(r.url());
    });
    await page.goto(URL);
    await settle(page);
    expect(scripts).toEqual([]); // only an inline script exists
    const bg = await page
      .locator('.om-button')
      .first()
      .evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(bg).toBe('rgb(104, 31, 45)'); // Editorial dominant accent, Oxblood #681F2D via tokens → semantic → component
    expect(
      await page.evaluate(
        () => getComputedStyle(document.querySelector('.om-display')!).fontFamily,
      ),
    ).toContain('Fraunces');
  });

  for (const theme of THEMES)
    for (const mode of MODES) {
      test(`axe: static page · ${theme}/${mode}`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' }); // axe samples colours; don't catch a mid-transition frame
        await page.goto(URL);
        await settle(page);
        await page.selectOption('#theme', theme);
        await page.selectOption('#mode', mode);
        await expectNoAxeViolations(page, `static ${theme}/${mode}`);
      });
    }

  test('native dialog and details work with CSS only', async ({ page }) => {
    await page.goto(URL);
    await settle(page);
    await page.getByRole('button', { name: 'Open dialog' }).click();
    await expect(page.getByRole('dialog', { name: 'Native dialog' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    const d = page.getByText('Does it need JavaScript?');
    await d.click();
    await expect(page.getByText('Not for these components.')).toBeVisible();
  });
});

test.describe('canonical origin', () => {
  for (const [route, expected] of [
    ['/', 'https://brand.lafronz.com/'],
    ['/color', 'https://brand.lafronz.com/color'],
    ['/components/button', 'https://brand.lafronz.com/components/button'],
  ] as const)
    test(`${route} declares ${expected}`, async ({ page }) => {
      await page.goto(route);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', expected);
    });
});

test.describe('core CSS published at /om/', () => {
  for (const [path, type, needle] of [
    ['/om/orchestral.css', /text\/css/, '--om-color-brand-signature-bg'],
    ['/om/carousel.js', /javascript/, 'enhanceCarousel'],
    ['/om/print.css', /text\/css/, '@media print'],
    ['/om/fonts.css', /text\/css/, '@font-face'],
    ['/om/README.txt', /text\/plain/, 'Orchestral Modernism core CSS'],
  ] as const)
    test(`${path} is served`, async ({ request }) => {
      const r = await request.get(path);
      expect(r.status()).toBe(200);
      expect(r.headers()['content-type']).toMatch(type);
      expect(await r.text()).toContain(needle);
    });

  test('fonts referenced by /om/fonts.css exist', async ({ request }) => {
    const css = await (await request.get('/om/fonts.css')).text();
    const urls = [...css.matchAll(/url\('\.\/(fonts\/[^']+)'\)/g)].map((m) => m[1]!);
    expect(urls.length).toBeGreaterThanOrEqual(8);
    for (const u of urls) expect((await request.get(`/om/${u}`)).status(), u).toBe(200);
  });
});
