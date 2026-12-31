# Editorial recipes

These patterns use `@lafronzt/core` and native HTML. The standalone example is `examples/static-html/editorial-patterns.html`. Run `pnpm build:examples` after building the packages, then serve `examples/static-html/dist` and open `/editorial-patterns.html`.

## Featured projects

Use one labelled, focusable region with direct-child slides. Each slide can contain a card, a linked feature or another self-contained item. The container adapts to one, two or three columns depending on its own width. Keep the scrollbar and native swipe available. Controls start hidden so a page without JavaScript still works.

```html
<div class="om-carousel" data-om-carousel>
  <div
    id="projects-track"
    class="om-carousel__track"
    tabindex="0"
    role="region"
    aria-label="Featured projects"
    aria-roledescription="carousel"
  >
    <article class="om-card om-carousel__slide"><h3>Station atlas</h3></article>
    <article class="om-card om-carousel__slide"><h3>Night service</h3></article>
    <article class="om-card om-carousel__slide"><h3>Platform notes</h3></article>
  </div>
  <div class="om-carousel__controls" hidden>
    <button
      class="om-button om-button--secondary"
      type="button"
      aria-controls="projects-track"
      data-om-carousel-prev
    >
      Previous
    </button>
    <button
      class="om-button om-button--secondary"
      type="button"
      aria-controls="projects-track"
      data-om-carousel-next
    >
      Next
    </button>
    <p class="om-carousel__position" role="status" aria-atomic="true"></p>
  </div>
</div>
```

With a bundler, import `enhanceCarousel` from `@lafronzt/core/carousel`. In Hugo or plain HTML, copy `dist/carousel.js` from the package and import its served URL in a module script.

```js
import { enhanceCarousel } from '/vendor/om/carousel.js';

for (const carousel of document.querySelectorAll('[data-om-carousel]')) {
  enhanceCarousel(carousel);
}
```

Previous and Next move one card at a time and are marked disabled at the ends. Left and Right scroll when the track itself has focus. Links and controls inside cards keep their own keyboard behavior. Movement from the buttons and keys is immediate. The optional `formatRange(first, last, total)` callback accepts one-based positions for translation. For an island or a dynamically rebuilt list, call the returned cleanup function before removing or replacing the markup, then enhance the new markup.

**Résumé mapping** Replace the `.project-carousel*` layout rules and the `[data-project-carousel]` block in `static/js/resume.js`. Keep project content, the cards’ internal layout and the featured section template in `layouts/index.html`.

## Topics and tags

Give each group a separate fieldset and each option a native input inside its label. An empty radio value represents All. Unchecked tag checkboxes represent an unrefined topic.

```html
<fieldset class="om-filter-group">
  <legend class="om-field__label">Topic</legend>
  <label class="om-filter-option"><input type="radio" name="topic" value="" checked /> All</label>
  <label class="om-filter-option">
    <input type="radio" name="topic" value="engineering" /> Engineering
  </label>
</fieldset>
<fieldset class="om-filter-group">
  <legend class="om-field__label">Tags (optional)</legend>
  <label class="om-filter-option"><input type="checkbox" name="tag" value="maps" /> Maps</label>
  <label class="om-filter-option"
    ><input type="checkbox" name="tag" value="data" /> Open data</label
  >
</fieldset>
```

Render only the tag choices relevant to the selected topic, or keep a shared tag list. The consumer controls form submission, URL state, clearing irrelevant tags, result matching and result announcements. Keep a single radio name within each form, and preserve keyboard focus when results update.

**Résumé mapping** Replace the control styling in `.lab-filter`, `.lab-filter__radio` and the selected-state rules for `.lab-topic`. Retain the Hugo taxonomy and result rules in `layouts/lab/list.html`. Its current combined topic-and-tag radio model needs a consumer-side change to support independent optional tags.

## Article metadata, figures and series

Use `.om-article-meta` for the author and machine-readable dates. Omit the Updated date when it does not add information. Use `figure` and `figcaption` for the lead image, with an optional credit inside the caption. Provide the intrinsic image dimensions and contextual alt text.

```html
<p class="om-article-meta">
  <span>By the editorial team</span>
  <span>Published <time datetime="2026-02-12">12 February 2026</time></span>
  <span>Updated <time datetime="2026-04-04">4 April 2026</time></span>
</p>
<figure class="om-figure om-figure--lead">
  <img
    src="/images/route-map.jpg"
    width="1200"
    height="800"
    alt="Three routes intersect at the central station"
  />
  <figcaption class="om-figure__caption">
    Service routes. <span>Credit: Planning team.</span>
  </figcaption>
</figure>
```

Wrap the reading body in `.om-prose`. Put series contents in labelled native navigation and preserve the order with an `ol`. Mark the current chapter with `aria-current="page"`. For previous and next links, include the direction and destination title, and render only the links that exist. Use `.om-editorial-list` for related reading, with one title link per entry.

```html
<nav class="om-series" aria-labelledby="series-title">
  <h2 class="om-h4" id="series-title">Railway information</h2>
  <ol class="om-series__list">
    <li><a class="om-link" href="/series/reading-order/">Reading order</a></li>
    <li><span aria-current="page">Designing for the timetable</span></li>
    <li><a class="om-link" href="/series/platform-notes/">Notes from the platform</a></li>
  </ol>
</nav>
<nav class="om-article-pager" aria-label="Article navigation">
  <a class="om-article-pager__link om-link" rel="prev" href="/series/reading-order/">
    <span class="om-caption">Previous in series</span> Reading order
  </a>
  <a class="om-article-pager__link om-link" rel="next" href="/series/platform-notes/">
    <span class="om-caption">Next in series</span> Notes from the platform
  </a>
</nav>
```

**Résumé mapping** Replace the generic date layout in `post-byline.html`, image and caption rules for `.post-lead-image` and `.post-figure`, and the visual portions of `.series-box`, `.series-pager` and `.related-reading`. Keep Hugo date formatting, series ordering, current-page selection and recommendations in `post-*.html` and `series-box.html`.

## Portfolio page

Assemble the page with PageShell, Navigation, Grid and Stack. Use the corresponding Core classes in Hugo.

- In `.om-shell__header`, link the wordmark to the home page and place `.om-nav.om-nav--horizontal` in a labelled `nav`. Keep the PageShell skip link pointing to a focusable main landmark.
- For a portrait hero, use `.om-grid` with `.om-stack` in the text column. Lead with the person’s name as the `h1`, one sentence about their work and useful links. Supply the portrait dimensions and an alt text appropriate to its purpose. Use an empty alt attribute when the portrait is decorative.
- In `.om-shell__footer`, use an `address` for contact details and a separate list of social links. Use `IconButton` for icon-only actions in React. Use an anchor with `.om-button.om-button--icon` and an accessible name for an icon-only destination. Hide the decorative icon from assistive technology and keep the link’s name explicit.
- Use the carousel for featured projects and EditorialList for a longer archive. Keep the site’s identity, portrait and destinations in the consuming project.

**Résumé mapping** The shell, column arrangement and contact link spacing can replace generic layout in the local header, portrait hero, footer and `.inline-links` rules. Brand art and social destinations stay local.

## Dated entries and print

Reuse `.om-editorial-list__item` for dated entries without wrapping the entire row in a link. Put `time` elements in `.om-editorial-list__meta` and place the role, school or credential title and its details in `.om-editorial-list__body`. Use a description list for issuer and credential ID. The mobile layout puts dates above the entry.

Load `@lafronzt/core/print.css` after the core stylesheet and add `om-print` to the page body. For static HTML, copy and link the package’s `dist/print.css`.

- Add `data-om-print-hide` to screen-only menus, interactive filters or unnecessary actions. Include any essential content in the printable body.
- Add `om-print-keep` to short experience entries or credentials that should stay together. Let long sections paginate. The recipe keeps headings with following text and avoids splitting figures when they fit.
- Use `om-print-only` for an explicit source URL or issue date. Set page size and margins in the consumer’s print dialog or export configuration.
- Print the semantic page directly. Verify page breaks at your intended size and copy text from the PDF to confirm it remains selectable.

**Résumé mapping** Replace the shared screen-only hiding, content-width resets and short-entry break rules in `resume-print.css` and `article-print.css`. Keep document-specific pagination, contact details, credential choices and CI PDF settings in the résumé repository.

## Narrow-screen layout notes

- **Carousel:** `.om-carousel__track` and `.om-carousel__controls` keep an 8px padding for focus rings and cancel it with a negative inline margin, so cards and buttons align with the heading above them. Do not add your own horizontal margin or padding to the carousel.
- **Page top:** put the first `.om-section` directly in `.om-shell__main` (or its first `.om-container`); the shell then adds no top padding, so the space above the page title is one section gap.
- **Hero:** below md the actions stack full width and the portrait shows above the heading (visual order only). Proposed.
