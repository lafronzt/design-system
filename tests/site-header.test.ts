import { describe, expect, it } from 'vitest';
import { enhanceSiteHeader } from '../packages/core/src/site-header.js';

function mount() {
  document.body.innerHTML = `
    <header class="om-site-header" id="h">
      <a href="/">Brand</a>
      <button type="button" hidden aria-expanded="false" aria-controls="n" data-om-site-header-toggle>Menu</button>
      <nav id="n" aria-label="Main"><ul><li><a href="/a">A</a></li></ul></nav>
    </header>`;
  return document.getElementById('h') as HTMLElement;
}

describe('enhanceSiteHeader', () => {
  it('reveals the toggle, toggles aria-expanded, closes on Escape and restores focus', () => {
    const root = mount();
    const toggle = root.querySelector('button') as HTMLButtonElement;
    const cleanup = enhanceSiteHeader(root);
    expect(toggle.hidden).toBe(false);
    expect(root).toHaveAttribute('data-enhanced');

    toggle.click();
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(root).toHaveAttribute('data-open');

    (root.querySelector('nav a') as HTMLAnchorElement).focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(root).not.toHaveAttribute('data-open');
    expect(document.activeElement).toBe(toggle);

    cleanup();
    expect(toggle.hidden).toBe(true);
    expect(root).not.toHaveAttribute('data-enhanced');
    toggle.click();
    expect(root).not.toHaveAttribute('data-open');
  });

  it('ignores Escape while closed and does nothing without a toggle', () => {
    const root = mount();
    const toggle = root.querySelector('button') as HTMLButtonElement;
    enhanceSiteHeader(root);
    (root.querySelector('a') as HTMLAnchorElement).focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(document.activeElement).not.toBe(toggle);

    document.body.innerHTML = '<header id="x"></header>';
    expect(() => enhanceSiteHeader(document.getElementById('x') as HTMLElement)()).not.toThrow();
  });
});
