# Layout

- **Spacing:** 4px base — `--om-space-{0,px,1,2,3,4,5,6,8,10,12,16,20,24,32}`. Semantic rhythm: `--om-density-{stack-tight,stack-default,stack-loose,section,gutter,inset-card,inset-control-x/y,inset-cell-x/y}` (themes change these: Engineering is dense, Editorial generous).
- **Containers:** `.om-container` (72rem), `--narrow` (48rem), `--wide` (90rem), `--prose` (40rem).
- **Primitives:** `.om-stack` (`--tight|--loose|--section`), `.om-cluster`, `.om-grid` (12 col; children set `--om-span`, `--om-span-md`, `--om-span-lg`), `.om-grid--auto` (intrinsic), `.om-divider` (`--strong|--heavy|--double|--vertical`).
- **Page shell:** `.om-shell` with `__header` (sticky), `__nav` (sidebar ≥lg with `--sidebar`), `__main`, `__aside` (≥xl with `--aside`), `__footer`, plus `.om-skip-link`.
- **Breakpoints:** sm 40rem · md 48rem · lg 64rem · xl 80rem · 2xl 96rem. Mobile-first. In CSS media queries use `@media (min-width: 48rem)` (custom properties don't work there); in JS read `tokens.primitive.breakpoint`.
- **Radii** 2/4/8 only; **z-index** from `--om-z-index-*`; **shadows** `--om-elevation-{raised,overlay,popover}`.
- **Responsive checks:** 320, 768, 1280 px; no horizontal scroll except data tables in a focusable region.
- Prefer whitespace and rules to extra containers. One surface level; never nest cards.
