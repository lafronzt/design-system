# @lafronzt/tailwind

Optional Tailwind CSS v4 bridge: maps Orchestral Modernism semantic tokens into `@theme inline`, so utilities such as `bg-surface-page` resolve to `var(--om-…)` and follow the active theme and mode.

```css
@import 'tailwindcss';
@import '@lafronzt/core/orchestral.css';
@import '@lafronzt/tailwind/theme.css';
```

The bridge is generated from the tokens. It has not yet been verified against a Tailwind compiler in CI; see `docs/LIMITATIONS.md`.
