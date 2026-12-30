# Known limitations & unresolved questions

Updated at the end of each phase. This is the honest list; nothing here is hidden behind a "complete".

## Not done / deviations from the brief

- **Storybook is not included** (ADR-007). Component pages, states and a playground live in the docs site instead.
- **No Turborepo** (ADR-001): evaluated and deferred; the build is fast and linear.
- **Nothing is published, deployed or pushed.** The six `@lafronzt/*` packages are unpublished (`pnpm release` is deliberately guarded), the `repository` URLs are placeholders, no remote repository exists, and the docs `site` is set to `https://brand.lafronz.com` but that domain is not yet live. The Release workflow is inert unless `RELEASE_ENABLED=true` is set.
- **Cloudflare config is untested against a real deployment** (`apps/docs/wrangler.jsonc`, `public/_headers`). It targets static assets only.
- **The repository uses the SHA-256 git object format** (ADR-019). Workflows use a manual checkout step because `actions/checkout` cannot read it. Verified for `push` events; **not verified for `pull_request` events** (GitHub's synthetic merge commit may not be fetchable in this format). Dependabot security updates failed on the first push and probably cannot work with SHA-256 repositories.
- **CI workflows are written but have never run on GitHub.** Their commands were run locally; the workflows themselves (action versions, caching, artifact paths) are unverified.

## Branding

- Wordmark, logo, imagery, social and document templates are **provisional** until Tyler approves; new choices are marked _Proposed_ in `brand/`.
- The wordmark is live text in the display face, not drawn artwork. There is no final logo, favicon set or Open Graph image generation.

## Accessibility

- Automated tests (axe, contrast maths, keyboard and reflow checks) **cannot prove WCAG conformance**. No screen-reader, voice-control, magnification or cognitive review has been performed; the checklist is in `docs/ACCESSIBILITY-MANUAL-CHECKS.md` and is still open.
- Axe runs over every built docs route in the default theme (light and dark, desktop) and over ten key routes across all 3 themes × 2 modes × 3 viewports. It does not cover every route in every combination, nor interactive states beyond those exercised by the keyboard tests.
- Markdown task-list checkboxes on the manual-checks page are labelled by a script (ADR-017); they are unnamed without JavaScript.
- Contrast is verified for the declared pairs in `tokens/contrast-pairs.json` (696 checks). A colour pairing not declared there is not checked. Antique Brass is intentionally unusable as small text on light surfaces (2.76:1 on Parchment).

## Testing

- **Visual regression is Chromium-only**, with separate Linux and macOS baselines. Use the _Update visual snapshots_ workflow for Linux captures and review changes before committing (ADR-011).
- No Firefox or WebKit coverage. No real-device testing.
- jsdom component tests cannot assert layout, focus visuals or real screen-reader output.

## Components and packages

- Behaviour-heavy components (menus, tabs, tooltips, dialogs with focus management) need `@lafronzt/react` (Radix) or your own headless layer; the CSS-only package covers native `<dialog>`, `<details>` and form controls.
- The React package ships 42 runtime exports covering the 32 requested components; some (for example Table, Navigation) are thin wrappers that expect consumers to compose content.
- `@lafronzt/icons` is a curated subset of 37 Lucide icons, not the full set.
- The **Tailwind bridge removes Tailwind's default colour, radius and shadow scales** (ADR-013). It is verified with Tailwind 4.3 in a unit test, not in a real application build.
- Fonts are self-hosted from Fontsource, Latin subsets only; no CJK or Cyrillic/Greek coverage was checked.
- Right-to-left layouts use logical properties but have not been visually verified.

## Examples

- The infrastructure dashboard uses **simulated, seeded data** and says so. There is no backend.
- The affordability calculator is an **illustrative model**, not official eligibility guidance. It applies no taxes, benefits or programme thresholds, only the commonly cited 30% / 50% rent-to-income rules of thumb, and states that on the page.
- The portfolio contact form validates in the browser and sends nothing.

## Unresolved questions for Tyler

1. Approve or revise the provisional brand decisions (`brand/README.md` lists them).
2. Final domain, GitHub organisation and npm scope availability for `@lafronzt`.
3. Whether to add Storybook after all, or keep the docs site as the single catalogue.
4. Preferred npm publishing approach (trusted publishing with provenance is recommended over a long-lived token).
5. Whether Engineering's tighter control height (still above the 24px minimum target) is acceptable for touch devices.

- **Brand marks (`@lafronzt/icons/brands`)** are Font Awesome Free Brands glyphs under CC BY 4.0, not the owners' current official logos. Attribution is required (ship `notices-brands.txt` with your credits) and the marks are trademarks of their owners. The résumé PDF page count depends on the consumer's print CSS and must be checked there.
