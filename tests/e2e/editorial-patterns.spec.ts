import { expect, test } from '@playwright/test';
import { expectNoAxeViolations, settle, VIEWPORTS } from './helpers';

const url = 'http://localhost:4175/editorial-patterns.html';

test('native carousel works without enhancement and stays within the 320px page', async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 800 },
  });
  try {
    await page.goto(url);
    const track = page.locator('#project-track');
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeHidden();
    expect(await track.evaluate((el) => el.scrollWidth)).toBeGreaterThan(
      await track.evaluate((el) => el.clientWidth),
    );
    await track.hover();
    await page.mouse.wheel(340, 0);
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(page.locator('.om-carousel__slide').last()).toHaveText(/Platform notes/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await page.close();
  }
});

test('carousel controls, arrow keys and range follow the visible cards', async ({ page }) => {
  await page.setViewportSize({ width: 880, height: 850 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(url);
  const previous = page.getByRole('button', { name: 'Previous', exact: true });
  const next = page.getByRole('button', { name: 'Next', exact: true });
  const position = page.getByRole('status');
  await expect(position).toHaveText('1–2 of 6');
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(position).toHaveText('2–3 of 6');
  const track = page.locator('#project-track');
  expect(await track.evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe('auto');
  await track.press('ArrowRight');
  await expect(position).toHaveText('3–4 of 6');
  await track.press('ArrowLeft');
  await expect(position).toHaveText('2–3 of 6');
  for (let i = 0; i < 3; i++) await next.click();
  await expect(position).toHaveText('5–6 of 6');
  await expect(next).toBeDisabled();
  await expect(next).toBeFocused();
  await previous.click();
  await expect(position).toHaveText('4–5 of 6');
  await track.getByRole('link', { name: 'Read the article on Platform notes' }).focus();
  await expect(
    track.getByRole('link', { name: 'Read the article on Platform notes' }),
  ).toBeFocused();
  const focusGaps = await track.evaluate((el) => {
    const link = document.activeElement!.getBoundingClientRect();
    const bounds = el.getBoundingClientRect();
    return [link.left - bounds.left, bounds.right - link.right];
  });
  expect(Math.min(...focusGaps)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(880);
});

test('carousel arrows follow direction in RTL', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(url);
  await page.evaluate(() => {
    document.documentElement.dir = 'rtl';
  });
  const track = page.locator('#project-track');
  const position = page.getByRole('status');
  await expect(position).toHaveText('1 of 6');
  await track.press('ArrowLeft');
  await expect(position).toHaveText('2 of 6');
  await track.press('ArrowRight');
  await expect(position).toHaveText('1 of 6');
  await expect(page.getByRole('button', { name: 'Previous', exact: true })).toBeDisabled();
});

test.describe('touch carousel', () => {
  test.use({ hasTouch: true, isMobile: true });
  test('a native swipe scrolls and updates the range', async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url);
    const track = page.locator('#project-track');
    await track.scrollIntoViewIfNeeded();
    const box = (await track.boundingBox())!;
    const touch = await context.newCDPSession(page);
    const y = Math.round(box.y + box.height / 2);
    const start = Math.round(box.x + box.width - 22);
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: start, y }],
    });
    for (let i = 1; i <= 8; i++) {
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: start - i * 32, y }],
      });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
    await expect(page.getByRole('status')).not.toHaveText('1 of 6');
  });
});

for (const mode of ['light', 'dark']) {
  test(`editorial patterns reflow and expose accessible filters in ${mode}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: VIEWPORTS.mobile.height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url);
    await page.evaluate((mode) => {
      document.documentElement.dataset.mode = mode;
    }, mode);
    await settle(page);
    const topic = page.getByRole('group', { name: 'Topic' });
    const all = topic.getByRole('radio', { name: 'All' });
    await expect(all).toBeChecked();
    await all.press('ArrowRight');
    await expect(topic.getByRole('radio', { name: 'Engineering' })).toBeChecked();
    const maps = page
      .getByRole('group', { name: 'Tags (optional)' })
      .getByRole('checkbox', { name: 'Maps' });
    await maps.press('Space');
    await expect(maps).toBeChecked();
    await expect(topic.getByRole('radio', { name: 'Engineering' })).toBeChecked();
    await expect(
      page
        .getByRole('navigation', { name: 'A short study of railway information' })
        .locator('[aria-current=page]'),
    ).toHaveText('Designing for the timetable');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expectNoAxeViolations(page, `editorial patterns at 320px in ${mode}`);
  });
}

test('print keeps article and résumé text and hides interactive sections', async ({ page }) => {
  await page.goto(url);
  const printOnly = page.getByText('Editorial patterns · Orchestral Modernism', { exact: true });
  await expect(printOnly).toBeHidden();
  await page.emulateMedia({ media: 'print' });
  await expect(printOnly).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Featured projects' })).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Experience and education' })).toBeVisible();
  await expect(page.getByText('Credential ID')).toBeVisible();
  await expect(page.locator('figcaption')).toBeVisible();
});

for (const width of [320, 390, 1280]) {
  test(`carousel slides and controls align with the column edge at ${width}px`, async ({
    browser,
  }) => {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    try {
      await page.goto(url);
      const m = await page.evaluate(() => {
        const left = (sel: string) => document.querySelector(sel)!.getBoundingClientRect().left;
        return {
          heading: left('#projects'),
          slide: left('.om-carousel__slide'),
          control: left('.om-carousel__controls > :first-child'),
          scrollWidth: document.documentElement.scrollWidth,
        };
      });
      expect(Math.abs(m.slide - m.heading)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.control - m.heading)).toBeLessThanOrEqual(1);
      expect(m.scrollWidth).toBe(width);
    } finally {
      await page.close();
    }
  });
}
