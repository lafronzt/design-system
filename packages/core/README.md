# @lafronzt/core

Framework-independent CSS for Orchestral Modernism: cascade layers (`om.reset`, `om.tokens`, `om.base`, `om.layout`, `om.components`, `om.utilities`), `.om-*` component classes, and self-hosted fonts (Fraunces, IBM Plex Sans, IBM Plex Mono; SIL OFL 1.1, licences included).

```html
<link rel="stylesheet" href="node_modules/@lafronzt/core/dist/orchestral.css" />
<html lang="en" data-theme="institutional">
  <button class="om-button om-button--primary">Save</button>
</html>
```

`orchestral.css` bundles tokens and styles; `styles.css` is styles only; `fonts.css` declares the font faces. No JavaScript is required for the CSS-only components (buttons, forms, cards, tables, native `<dialog>`, `<details>`). Complex widgets (menus, tabs, tooltips) need the React wrappers or your own behaviour.

## Editorial patterns

Core includes carousel, grouped filter, figure, article metadata and series styles. Import
`enhanceCarousel` from `@lafronzt/core/carousel` only when you want carousel buttons and range text.
Site chrome (`.om-site-header`, `.om-site-footer`, `.om-section`, `.om-page-header`, `.om-hero`, `.om-entry-card`, `.om-tag-list`, `.om-link-list`) works without JavaScript. Import `enhanceSiteHeader` from `@lafronzt/core/site-header` to collapse the header navigation behind a toggle on narrow screens.
Use `@lafronzt/core/print.css` and opt in with `<body class="om-print">` for printable articles and résumés.
See [editorial recipes](https://brand.lafronz.com/editorial-recipes) for HTML and Hugo integration.
