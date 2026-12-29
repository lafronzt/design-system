# @lafronzt/core

Framework-independent CSS for Orchestral Modernism: cascade layers (`om.reset`, `om.tokens`, `om.base`, `om.layout`, `om.components`, `om.utilities`), `.om-*` component classes, and self-hosted fonts (Fraunces, IBM Plex Sans, IBM Plex Mono; SIL OFL 1.1, licences included).

```html
<link rel="stylesheet" href="node_modules/@lafronzt/core/dist/orchestral.css" />
<html lang="en" data-theme="institutional">
  <button class="om-button om-button--primary">Save</button>
</html>
```

`orchestral.css` bundles tokens and styles; `styles.css` is styles only; `fonts.css` declares the font faces. No JavaScript is required for the CSS-only components (buttons, forms, cards, tables, native `<dialog>`, `<details>`). Complex widgets (menus, tabs, tooltips) need the React wrappers or your own behaviour.
