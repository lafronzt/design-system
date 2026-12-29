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
    expect(bg).toBe('rgb(104, 31, 45)'); // Oxblood #681F2D via tokens → semantic → component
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
