import { expect, test } from '@playwright/test';
import { settle } from './helpers';

test.describe('keyboard and focus', () => {
  test('skip link is first tab stop and moves focus to main', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(page.locator('main#main')).toBeFocused();
  });

  test('focus indicator is visible (≥2px outline) on links, buttons and inputs', async ({
    page,
  }) => {
    await page.goto('/components/button');
    await settle(page);
    for (const loc of [
      page.locator('main .om-button').first(),
      page.locator('.om-nav__link').first(),
      page.locator('#om-theme'),
    ]) {
      await loc.focus();
      const o = await loc.evaluate((el) => {
        const s = getComputedStyle(el);
        return {
          style: s.outlineStyle,
          width: parseFloat(s.outlineWidth),
          offset: parseFloat(s.outlineOffset),
        };
      });
      expect(o.style).not.toBe('none');
      expect(o.width).toBeGreaterThanOrEqual(2);
    }
  });

  test('PageShell stack navigation remains keyboard-accessible at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.setContent(`
      <div class="om-shell om-shell--sidebar om-shell--stack-nav">
        <a class="om-skip-link" href="#content">Skip to content</a>
        <header class="om-shell__header">Example</header>
        <div class="om-shell__nav">
          <nav aria-label="Primary"><a href="#content">Documentation</a></nav>
        </div>
        <main class="om-shell__main" id="content" tabindex="-1">Main content</main>
      </div>
    `);
    await page.addStyleTag({ path: 'packages/core/dist/orchestral.css' });
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await page.keyboard.press('Tab');
    await expect(skip).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Documentation' })).toBeFocused();
    await skip.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();
  });

  test('civic calculator separates required rent from an explicit zero', async ({ page }) => {
    await page.goto('/examples/affordability');
    await settle(page);
    const rent = page.getByLabel('Monthly rent');
    await rent.fill('');
    await expect(rent).toHaveAttribute('aria-invalid', 'true');
    await rent.fill(',1,200');
    await expect(rent).toHaveAttribute('aria-invalid', 'true');
    await rent.fill('0');
    await expect(rent).not.toHaveAttribute('aria-invalid');
    await expect(page.getByText('Within guideline', { exact: true })).toBeVisible();
  });

  test('dashboard range panel contains the chart and its full data table', async ({ page }) => {
    await page.goto('/examples/infrastructure');
    await settle(page);
    await page.getByRole('tab', { name: 'Last 24h' }).click();
    const panel = page.getByRole('tabpanel', { name: 'Last 24h' });
    await expect(panel.getByRole('img', { name: /p95 latency by region/ })).toBeVisible();
    await page.getByRole('switch', { name: 'Show data table' }).click();
    await expect(panel.getByRole('table').getByRole('row')).toHaveCount(49);
  });

  test('dialog: opens, traps focus, closes with Escape, returns focus', async ({ page }) => {
    await page.goto('/components/dialog');
    await settle(page);
    const trigger = page.getByRole('button', { name: 'Delete project' }).first();
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dlg = page.getByRole('dialog', { name: 'Delete this project?' });
    await expect(dlg).toBeVisible();
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press('Tab');
      expect(await dlg.evaluate((d) => d.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dlg).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('tabs: arrow keys move selection; Home/End jump', async ({ page }) => {
    await page.goto('/components/tabs');
    await settle(page);
    const first = page.getByRole('tab', { name: 'CSS' });
    await first.focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'React' })).toHaveAttribute('aria-selected', 'true');
    await page.keyboard.press('End');
    await expect(page.getByRole('tab', { name: 'Tailwind' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    await page.keyboard.press('Home');
    await expect(first).toHaveAttribute('aria-selected', 'true');
  });

  test('accordion and dropdown menu operate by keyboard', async ({ page }) => {
    await page.goto('/components/accordion');
    await settle(page);
    const t = page.getByRole('button', { name: 'Does it need React?' });
    await t.focus();
    await page.keyboard.press('Space');
    await expect(t).toHaveAttribute('aria-expanded', 'true');
    await page.goto('/components/dropdown-menu');
    await settle(page);
    await page.getByRole('button', { name: 'Actions' }).first().focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menu')).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('menu')).toBeHidden();
  });

  test('infrastructure example: incident dialog + sortable table by keyboard', async ({ page }) => {
    await page.goto('/examples/infrastructure');
    await settle(page);
    await page.getByRole('button', { name: 'Acknowledge incident' }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('textbox', { name: 'Note' }).fill('Paging platform team');
    await page.getByRole('button', { name: 'Acknowledge', exact: true }).click();
    await expect(page.getByText('Incident acknowledged')).toBeVisible();
    const hdr = page.getByRole('columnheader', { name: /p95/ });
    await hdr.getByRole('button').focus();
    await page.keyboard.press('Enter');
    await expect(hdr).toHaveAttribute('aria-sort', 'ascending');
  });

  test('forms announce errors and associate them with fields (portfolio)', async ({ page }) => {
    await page.goto('/examples/portfolio');
    await settle(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    const name = page.getByLabel(/^Name/);
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    await expect(name).toHaveAccessibleDescription(/Enter your name/);
    await expect(page.getByRole('alert').first()).toContainText('problem');
  });
});

test.describe('interactive target size (WCAG 2.5.8 ≥ 24×24 CSS px)', () => {
  for (const route of [
    '/components/button',
    '/examples/portfolio',
    '/examples/infrastructure',
    '/examples/affordability',
    '/playground',
  ]) {
    for (const theme of ['editorial', 'engineering']) {
      test(`${route} · ${theme}`, async ({ page }) => {
        await page.addInitScript(
          (t) => localStorage.setItem('om-preference', JSON.stringify({ theme: t, mode: 'light' })),
          theme,
        );
        await page.goto(route);
        await settle(page);
        const small = await page.evaluate(() => {
          const sel =
            'button, input:not([type=hidden]), select, textarea, [role=tab], [role=switch], [role=checkbox], [role=radio], .om-nav__link';
          return [...document.querySelectorAll<HTMLElement>(sel)]
            .filter((el) => {
              const r = el.getBoundingClientRect();
              const cs = getComputedStyle(el);
              return (
                r.width > 0 &&
                r.height > 0 &&
                cs.visibility !== 'hidden' &&
                !el.closest('.om-visually-hidden') &&
                el.getAttribute('type') !== 'range' &&
                (r.width < 24 || r.height < 24)
              );
            })
            .map(
              (el) =>
                `${el.tagName.toLowerCase()}.${el.className} ${Math.round(el.getBoundingClientRect().width)}×${Math.round(el.getBoundingClientRect().height)}`,
            );
        });
        expect(small).toEqual([]);
      });
    }
  }
});

test.describe('navigation state', () => {
  for (const [route, name] of [
    ['/color', 'Color'],
    ['/typography', 'Typography'],
    ['/themes', 'Themes'],
  ] as const)
    test(`${route} marks "${name}" as the current page in the sidebar`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(route);
      const current = page.locator('.om-nav__link[aria-current="page"]');
      await expect(current.first()).toHaveText(new RegExp(name));
    });
});
