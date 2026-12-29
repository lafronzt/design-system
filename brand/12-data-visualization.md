---
title: Data visualization
order: 12
---

# Data visualization

- **Palettes** (tokens `color.dataviz.*`): _categorical_ (8, verified ≥3:1 against surfaces and ≥10 ΔE₂₀₀₀ apart), _sequential_ (olive, monotonic lightness), _diverging_ (oxblood ↔ info, neutral midpoint). Light and dark variants differ. Charts carry at most one red: the categorical and diverging palettes keep Oxblood, and La Fronz Red is not added to them, so the two reds never meet in a chart.
- **Never rely on colour alone:** label series directly, vary marker shape or line dash, and keep at most 5–6 series per chart.
- **Structure:** title states the finding; subtitle states the measure and unit; source and date beneath. Gridlines are hairlines; axes use `color.dataviz.axis`; text is Plex Sans 13px; numbers are tabular.
- **Accessible alternatives:** every chart has a text summary and an adjacent data table (or a toggle). Charts are SVG with `role="img"` and an `aria-labelledby` title + description, or are marked up as tables.
- **Honesty:** zero baselines for bars; consistent scales across small multiples; show uncertainty; no 3D, no dual axes without strong justification.
- **Density:** Institutional favours annotated, sparse charts; Engineering favours small multiples and sparklines.
