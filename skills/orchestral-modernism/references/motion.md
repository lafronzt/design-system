# Motion

Subtle, purposeful, short. Tokens: `--om-transition-duration-{micro 120ms, standard 200ms, expressive 320ms}`, `--om-transition-easing-{standard,enter,exit}`. Primitive `--om-motion-duration-{instant,fast,base,slow,deliberate}`.

- Animate `opacity`, `transform`, `background-color`, `border-color` only. Never layout properties.
- Enter with `enter` easing, leave with `exit`, state changes with `standard`.
- Overlays fade/translate ≤8px. No bounce, parallax, auto-playing carousels.
- Loading: skeleton (`.om-skeleton`) plus a polite status (`LoadingState`).
- **Reduced motion is automatic** in the base layer (`prefers-reduced-motion: reduce` collapses durations). Don't use JS timers for motion that must be skippable; and never convey information through motion alone.
