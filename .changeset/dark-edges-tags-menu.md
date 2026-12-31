---
'@lafronzt/tokens': patch
'@lafronzt/themes': patch
'@lafronzt/core': patch
---

Make clickable card edges visible: new semantic `color.border.edge` (3:1 or better on page and raised surfaces) used by `.om-card--link`, `.om-card--interactive` and `.om-link-list--tiles` links, through a `card.border-interactive` component token. Quieten neutral tags and badges in dark mode with new `color.tag.bg`, `color.tag.border` and `color.tag.fg` (text 4.5:1 or better); light mode is unchanged. In the enhanced stacked mobile menu the current page uses an inline-start accent bar instead of a full-width bottom rule; desktop is unchanged.
