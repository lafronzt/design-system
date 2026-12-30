# Color

**Brand primitives:** La Fronz Red #740000 · Parchment #F6F0E5 · Oxblood #681F2D · Carbon #231F20 · Antique Brass #B58A4B · Heritage Olive #4D573A · Midnight Petrol #253C47 · Warm Stone #D9CCB8 · Dark Walnut #2F271F. Ramps 50–950: `--om-color-<hue>-<step>` (neutral, fronz, oxblood, brass, olive, petrol, walnut, plus derived success/warning/danger/info/plum/terracotta).

**Only use semantic tokens in product code:**

- Surfaces `--om-color-surface-{page,raised,sunken,overlay,inverse,accent}`
- Text `--om-color-text-{primary,secondary,tertiary,disabled,inverse,link,link-hover,accent,accent-on-inverse}`
- Borders `--om-color-border-{subtle,default,strong,accent}` (default/strong are ≥3:1 for control boundaries; subtle is decorative)
- Actions `--om-color-action-{primary,secondary,ghost,danger}-*`
- Brand reds `--om-color-brand-{signature,expression}-{bg,bg-hover,bg-active,fg,text,subtle,border}`: **La Fronz Red is the signature (identity, default primary); Oxblood is the expression (editorial voice).** Both exist in every theme and mode. Default brand colour by identity: personal/professional = La Fronz Red, Editorial = Oxblood, Engineering = Midnight Petrol, Institutional = Heritage Olive. **Never put one red against the other** (fill on fill, or text on the other's fill) and never use both in one chart; separate them with a neutral surface.
- Status `--om-color-status-{success,warning,danger,info}-{subtle-bg,fg,solid,on-solid,border}`
- Focus `--om-color-focus-ring`, selection, scrim
- Data viz `--om-color-dataviz-{categorical-1…8,sequential-1…7,diverging-1…7,grid,axis}`

## Pairings already verified (all themes, both modes)

text-* on every surface; link on surfaces; action fg on bg (all states); status fg on subtle-bg; status solid ≥3:1 on page; focus ring ≥3:1 on every surface; dataviz categorical ≥3:1 on page/raised. Anything else — **add it to `tokens/contrast-pairs.json` and run `pnpm tokens:contrast`.**

## Rules

- Antique Brass (2.76:1 on Parchment) is decorative only: rules, hairlines, small marks and decorative edges. It is not text, a link colour or a button fill in any theme or mode. Use `--om-color-text-accent` for text and a contrast-tested semantic foreground for meaningful graphics.
- Never compute colours with opacity over unknown backgrounds for text.
- Dark mode raises surfaces by lightness (page → raised → overlay); no heavy shadows.
- Never use colour alone for state; pair with icon/text/shape.
- Tokens recompute where `data-theme`/`data-mode` is set, so you can scope a dark panel: `<section data-mode="dark">`.
