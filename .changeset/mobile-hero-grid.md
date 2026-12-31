---
'@lafronzt/core': patch
'@lafronzt/react': patch
---

Mobile hero (Proposed): below md, `.om-hero__actions` is a two-column grid (the first action spans both columns, the rest share the next row, a lone last action spans both so there is never an empty column, labels centred), and `.om-hero__portrait` is 128px (`--om-space-32`) above the copy by visual order only. Adds `.om-card--compact` (and `Card compact`): smaller padding and gap, no child margins. Layouts from md are unchanged.
