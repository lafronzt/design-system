/**
 * Runtime helpers for Orchestral Modernism themes. Framework-independent, no dependencies.
 *
 * Contract: set `data-theme` and `data-mode` on the same element (usually <html>).
 * Light is the default: with no `data-mode`, the light palette applies. Dark is opt-in via
 * `data-mode="dark"`; `data-mode="system"` follows the OS `prefers-color-scheme`.
 */
export const THEMES = ['editorial', 'engineering', 'institutional'] as const;
export const MODES = ['light', 'dark'] as const;
export type ThemeName = (typeof THEMES)[number];
export type ColorMode = (typeof MODES)[number];
/** 'system' sets data-mode="system" so the OS preference applies. */
export type ModePreference = ColorMode | 'system';

export interface ThemePreference {
  theme: ThemeName;
  mode: ModePreference;
}

export const DEFAULT_THEME: ThemeName = 'editorial';
/** Light is the default mode; dark and OS-following are explicit choices. */
export const DEFAULT_MODE: ModePreference = 'light';
export const STORAGE_KEY = 'om-preference';

export const isTheme = (v: unknown): v is ThemeName => THEMES.includes(v as ThemeName);
export const isModePreference = (v: unknown): v is ModePreference =>
  v === 'system' || MODES.includes(v as ColorMode);

/** Apply a preference to an element (defaults to <html>). */
export function applyPreference(
  pref: ThemePreference,
  el: HTMLElement = document.documentElement,
): void {
  el.setAttribute('data-theme', pref.theme);
  el.setAttribute('data-mode', pref.mode);
}

export function readStoredPreference(
  storage: Pick<Storage, 'getItem'> = localStorage,
): ThemePreference | null {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ThemePreference>;
    if (isTheme(parsed.theme) && isModePreference(parsed.mode))
      return { theme: parsed.theme, mode: parsed.mode };
  } catch {
    /* storage unavailable or corrupt: fall through */
  }
  return null;
}

export function storePreference(
  pref: ThemePreference,
  storage: Pick<Storage, 'setItem'> = localStorage,
): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(pref));
  } catch {
    /* private mode etc.: preference simply isn't persisted */
  }
}

/** Resolve the mode actually in effect (needed when you must know light vs dark, e.g. for charts). */
export function resolveMode(
  pref: ModePreference,
  matchMedia: typeof window.matchMedia = window.matchMedia.bind(window),
): ColorMode {
  return pref === 'system'
    ? matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light'
    : pref;
}

/**
 * Inline this in <head> BEFORE stylesheets paint to avoid a flash of the wrong theme.
 * Stays tiny and defensive: any failure leaves the defaults in place.
 */
export function themeInitScript(defaultTheme: ThemeName = DEFAULT_THEME): string {
  return `(function(){try{var d=document.documentElement,p=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||'null'),t=${JSON.stringify(THEMES)};d.setAttribute('data-theme',p&&t.indexOf(p.theme)>-1?p.theme:${JSON.stringify(defaultTheme)});if(p&&(p.mode==='light'||p.mode==='dark'||p.mode==='system'))d.setAttribute('data-mode',p.mode)}catch(e){document.documentElement.setAttribute('data-theme',${JSON.stringify(defaultTheme)})}})();`;
}
