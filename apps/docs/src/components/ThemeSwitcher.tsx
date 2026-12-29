import { useEffect, useState } from 'react';
import {
  THEMES,
  applyPreference,
  readStoredPreference,
  storePreference,
  type ModePreference,
  type ThemeName,
} from '@lafronzt/themes';

const labels: Record<ThemeName, string> = {
  editorial: 'Editorial',
  engineering: 'Engineering',
  institutional: 'Institutional',
};

/** Header control: theme + mode. `lockedTheme` pins the theme on pages that demonstrate one theme (examples). */
export default function ThemeSwitcher({ lockedTheme }: { lockedTheme?: ThemeName }) {
  const [theme, setTheme] = useState<ThemeName>(lockedTheme ?? 'editorial');
  const [mode, setMode] = useState<ModePreference>('system');

  // Reading localStorage must happen after hydration (it doesn't exist during SSR), so state is set in an effect on purpose.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const stored = readStoredPreference();
    if (stored) {
      if (!lockedTheme) setTheme(stored.theme);
      setMode(stored.mode);
    } else if (!lockedTheme)
      setTheme((document.documentElement.dataset.theme as ThemeName) ?? 'editorial');
  }, [lockedTheme]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const update = (next: { theme?: ThemeName; mode?: ModePreference }) => {
    const pref = { theme: next.theme ?? theme, mode: next.mode ?? mode };
    setTheme(pref.theme);
    setMode(pref.mode);
    applyPreference({ theme: lockedTheme ?? pref.theme, mode: pref.mode });
    if (!lockedTheme) storePreference(pref);
    else storePreference({ theme: readStoredPreference()?.theme ?? 'editorial', mode: pref.mode });
    window.dispatchEvent(new CustomEvent('om-preference', { detail: pref }));
  };

  return (
    <div className="docs-switcher" role="group" aria-label="Appearance">
      {lockedTheme ? (
        <span className="om-badge om-badge--accent" title="This example always uses its own theme">
          {labels[lockedTheme]} theme
        </span>
      ) : (
        <>
          <label className="om-visually-hidden" htmlFor="om-theme">
            Theme
          </label>
          <div className="om-select-wrap">
            <select
              id="om-theme"
              className="om-select"
              value={theme}
              onChange={(e) => update({ theme: e.target.value as ThemeName })}
            >
              {THEMES.map((t) => (
                <option key={t} value={t}>
                  {labels[t]}
                </option>
              ))}
            </select>
          </div>
        </>
      )}
      <label className="om-visually-hidden" htmlFor="om-mode">
        Color mode
      </label>
      <div className="om-select-wrap">
        <select
          id="om-mode"
          className="om-select"
          value={mode}
          onChange={(e) => update({ mode: e.target.value as ModePreference })}
        >
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </div>
    </div>
  );
}
