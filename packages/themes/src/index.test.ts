import { describe, expect, it } from 'vitest';
import {
  applyPreference,
  readStoredPreference,
  storePreference,
  themeInitScript,
  resolveMode,
  STORAGE_KEY,
} from './index';

const memory = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
};

describe('theme runtime', () => {
  it('applies theme and mode attributes; "system" removes data-mode', () => {
    const el = document.createElement('div');
    applyPreference({ theme: 'engineering', mode: 'dark' }, el);
    expect(el.dataset.theme).toBe('engineering');
    expect(el.dataset.mode).toBe('dark');
    applyPreference({ theme: 'engineering', mode: 'system' }, el);
    expect(el.hasAttribute('data-mode')).toBe(false);
  });

  it('round-trips and validates stored preferences', () => {
    const s = memory();
    expect(readStoredPreference(s)).toBeNull();
    storePreference({ theme: 'institutional', mode: 'light' }, s);
    expect(readStoredPreference(s)).toEqual({ theme: 'institutional', mode: 'light' });
    s.setItem(STORAGE_KEY, JSON.stringify({ theme: 'evil', mode: 'dark' }));
    expect(readStoredPreference(s)).toBeNull();
    s.setItem(STORAGE_KEY, '{not json');
    expect(readStoredPreference(s)).toBeNull();
  });

  it('resolves system mode via matchMedia', () => {
    expect(resolveMode('system', (() => ({ matches: true })) as never)).toBe('dark');
    expect(resolveMode('light', (() => ({ matches: true })) as never)).toBe('light');
  });

  it('init script applies a stored theme and survives bad storage', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme: 'engineering', mode: 'dark' }));
    new Function(themeInitScript())();
    expect(document.documentElement.dataset.theme).toBe('engineering');
    expect(document.documentElement.dataset.mode).toBe('dark');
    localStorage.setItem(STORAGE_KEY, 'garbage');
    document.documentElement.removeAttribute('data-mode');
    new Function(themeInitScript('institutional'))();
    expect(document.documentElement.dataset.theme).toBe('institutional');
  });
});
