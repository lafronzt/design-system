# @lafronzt/themes

Theme and colour-mode runtime for Orchestral Modernism: Editorial, Engineering and Institutional, each in light and dark.

```ts
import { applyPreference, themeInitScript } from '@lafronzt/themes';
applyPreference({ theme: 'engineering', mode: 'system' }); // sets data-theme / data-mode on <html>
```

Inline `themeInitScript()` in `<head>` to avoid a flash of the wrong theme. Preferences persist under `localStorage['om-preference']`. `data-theme` and `data-mode` must be on the same element. Per-theme CSS is at `@lafronzt/themes/css/<theme>.css`.
