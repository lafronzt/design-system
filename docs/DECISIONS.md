# Architecture decision log

Format: ID · decision · why · trade-off. Provisional branding decisions live in `brand/README.md`.

**ADR-001 · pnpm workspaces, no Turborepo.** Six publishable packages plus the docs app and examples, with a linear build graph; `pnpm -r` handles topological order. Turborepo's value is remote caching and task graphs at scale; neither applies yet. Revisit if CI build time exceeds ~5 minutes.

**ADR-002 · Style Dictionary resolves web tokens and feeds typed DTCG exports.** The source dialect in `tokens/**/*.json` carries web-oriented units and fluid extensions. The build preserves CSS aliases for runtime themes and writes complete, resolved DTCG 2025.10 files for each family and mode. Interchange consumers get typed values and optional CSS metadata. The web build keeps its fluid sizing and existing CSS/JS APIs.

**ADR-003 · Fluid type via `$extensions`.** DTCG `dimension` cannot express `clamp()`. Tokens store the desktop size as `$value` and the mobile size in `$extensions["om.fluid"]`; a custom transform emits `clamp()`.

**ADR-004 · Themes are semantic-token overrides.** Three themes × two modes are selected by `data-theme` / `data-mode` attributes. Components only read semantic/component tokens. Overlay wrappers accept a portal container in the active theme scope for embedded applications. A validator enforces light/dark parity of the _base_ semantic tokens; a theme may override only one mode, so per-theme parity is deliberately not required (the contrast report still checks every theme × mode).

**ADR-005 · Core is CSS-first.** `@lafronzt/core` ships layered CSS (`@layer om.reset, om.tokens, om.base, om.layout, om.components, om.utilities`) with BEM-style `.om-*` classes. React adds behaviour via Radix primitives (`radix-ui`), not a re-implementation of accessibility logic. Non-React consumers get CSS-only components (native `<dialog>`, `<details>`, form controls); behaviour-heavy ones (tabs, menus, tooltips) require a headless library or React.

**ADR-006 · Astro for docs.** Static output suits Cloudflare; React islands only where interaction is needed (playground, examples). Documentation proves the core CSS works outside React.

**ADR-007 · Storybook deferred.** The brief lists `apps/storybook`. The docs site already provides component pages, states, and a playground; a second catalog duplicates maintenance. Revisit if consumers need isolated story-driven visual tests. _Deviation from brief; flagged._

**ADR-008 · TypeScript 6.0.x.** `typescript-eslint` currently supports TypeScript < 6.1. Do not bump to TS 7 until it does.

**ADR-009 · Fonts via Fontsource.** Self-hosted, SIL OFL 1.1 (Fraunces, IBM Plex). Licenses copied to `brand/licenses/`.

**ADR-010 · Lucide for icons.** `lucide-react` in React; `@lafronzt/icons` exposes a curated static SVG set for non-React consumers.

**ADR-011 · Chromium visual baselines are platform-specific.** Keep Linux CI and macOS developer snapshots in separate directories because Chromium renders fonts differently across platforms. The visual check and Linux snapshot workflow both use Ubuntu 24.04. Review snapshot changes before adopting them.

**ADR-012 · Grid is one column below `md`.** The 12-column grid with 32px gutters cannot fit a 320–375px viewport (11 gutters alone are 352px), which caused horizontal overflow found by the reflow tests. `.om-grid` is single-column by default and 12-column from `md`; use `--om-span-md` / `--om-span-lg` for spans. `.om-grid--auto` is unaffected.

**ADR-013 · The Tailwind bridge removes Tailwind's default colour, radius and shadow scales.** Otherwise `bg-red-500` or `rounded-md` (6px, off our 2/4/8 scale) silently bypass the tokens. Utilities are named for the system (`bg-surface-raised`, `text-ink-primary`, `rounded-control`). Consumers who want the default palette alongside should not use this package. Verified by compiling with real Tailwind v4 in `tests/tailwind.test.ts`.

**ADR-014 · Auto-updating content is opt-in.** The infrastructure example's live refresh is off by default and controlled by a labelled switch (WCAG 2.2.2 Pause, Stop, Hide). Its data is a seeded simulation and is labelled as simulated.

**ADR-015 · Scrollable regions are keyboard-focusable and named.** Tables and code blocks that can scroll get `tabindex="0"`; tables also get `role="region"` with a unique name. Found by axe (`scrollable-region-focusable`, `landmark-unique`) across the matrix.

**ADR-016 · Charts are dependency-free SVG with text alternatives.** The examples draw SVG from tokens (so they follow theme and mode) and always offer a data table or a descriptive `<desc>`; colour is never the only encoding (dashes, direct labels). A chart library was not justified for three demonstrations.

**ADR-017 · Markdown task-list labelling is done by a page script, not a rehype plugin.** Astro 7's default Markdown processor needs an extra package for rehype plugins; a six-line script on the one page that needs it keeps dependencies minimal. Trade-off: those checkboxes are unnamed until JavaScript runs.

**ADR-018 · La Fronz Red joins as the canonical primary; Oxblood becomes the expression.** Colour-system change request: add `#740000` as a ninth brand primitive (`color.fronz` ramp, anchor exact at 700; existing ramps are byte-identical). _La Fronz Red is the signature; Oxblood is the expression._ Implementation, without new themes or duplicated components:

- **Base (no `data-theme`) is the personal/professional identity**, so its primary actions, links and accents moved from Oxblood to La Fronz Red. Editorial now overrides them back to Oxblood explicitly (and its existing brass dark-mode actions are pinned), so **Editorial's resolved colours are unchanged** (verified by snapshotting every `--om-color-*` per theme × mode before and after). Engineering and Institutional dark previously inherited a red `accent-on-inverse` from the base; that is now Petrol / Olive, matching their identities.
- **Both reds exist in every theme** via semantic `color.brand.{signature,expression}.{bg,bg-hover,bg-active,fg,text,subtle,border}`, defined once in the base light/dark files. Badge gained `signature` / `expression` tones from these; no component was duplicated.
- **Dark mode** uses lighter steps (La Fronz 200/300, Oxblood 200/300). Contrast checks forced two corrections (text on raised surfaces needs step 200; borders need step 300).
- **The reds are never used against each other.** `tokens/contrast-pairs.json` asserts the pairs that must _fail_ (solid on solid, red text on the other red's fill) in every theme and mode, alongside 192 positive brand checks.
- **Data visualisation is unchanged** (categorical and diverging keep Oxblood) so no chart carries both reds and the validated palette stays valid.
- Trade-off: defaulting the base to La Fronz Red changes the look of any consumer that used the un-themed default; themed consumers are unaffected. Token mapping approved by Tyler on 2026-12-30 (`brand/README.md` item 7). Storybook, named in the change request, does not exist (ADR-007), so it is not updated.

**ADR-019 · The repository stays on the SHA-256 git object format; workflows check out manually.** The owner chose SHA-256. `actions/checkout` runs a SHA-1 `git init` and cannot fetch 64-character commit IDs (first CI run failed at checkout), so every workflow replaces it with an inline step: `git init --object-format=sha256`, authenticated `git fetch --depth=1 origin $GITHUB_SHA`, `git checkout --detach`. A local composite action cannot be used because it lives in the repo being checked out. The step was verified against the real remote for a push-event SHA. Trade-offs: GitHub does not officially document SHA-256 repository support; tools that assume SHA-1 (Dependabot, some third-party actions) may fail; if the format ever causes more cost than value, converting to SHA-1 is a history rewrite plus force-push.

**ADR-020 · GitHub Packages release (opt-in) and a public core-CSS path.** `publish-github.yml` is manual, guarded by `PUBLISH_ENABLED`, publishes with `--access public` to the GitHub Packages registry (changed from restricted after the first run published the packages as public; GitHub cannot make a public npm package private again) (scope matches the owner; `GITHUB_TOKEN` suffices) and attaches tarballs to a GitHub Release. The docs build also copies core CSS and fonts to `/om/` for plain-HTML projects. Trade-offs: consumers still need a `read:packages` PAT; `/om/` is public and unversioned (always the latest deploy); the six 0.1.0 packages are public.

**ADR-021 · Readability and visual-balance refinement (light default, sans-led headings, editorial lists).** The first implementation leaned on the retro-lounge reading of the brand: dark Walnut/Brass Editorial surfaces appearing whenever the OS was dark, Oxblood actions, 120px Fraunces display, Fraunces on every heading and card title, and card grids for article listings. Changes, approved by Tyler on 2026-12-30 (`brand/README.md` item 6):

- **Light is the default.** Omitting `data-mode` is light. Dark is explicit (`dark`), and following the OS is an explicit `data-mode="system"` (previously, omission followed the OS). A stored preference always wins. The generated CSS switched its `prefers-color-scheme` rules from `:not([data-mode])` to `[data-mode="system"]`. **Breaking** for consumers that relied on omission following the OS (pre-release 0.1.0).
- **La Fronz Red is the primary in every theme.** Editorial no longer overrides actions or links to Oxblood. Oxblood is expression: Editorial kickers/tints and a new `color.brand.expression.surface` (+ `surface-fg`) used by `.om-feature`, one per view.
- **Dark mode is Carbon, not Walnut.** Editorial dark inherits the base neutral surfaces and La Fronz actions; Engineering dark uses light Petrol steps for links and actions instead of Brass. Brass is decorative only (rules, hairlines, small marks). Walnut remains a primitive but no theme uses it as a surface. Contrast: 896 checks pass in all 8 theme/mode combinations.
- **Type.** Heading family is Plex Sans; new `type.family.editorial` (Fraunces) is applied to display, Editorial h1/h2 and Institutional h1 only. Scale reduced: display 40→64px (was 64→120), h1 26→36, h2 22→28, h3 19→22. Engineering is compact. New `type.prose.*` role (fluid 17→19px, line height 1.7, via the existing fluid `font.size.lg`) and a `font.line-height.reading` primitive; `layout.measure-prose` tightened from 40rem to 38rem so the measure is about 55–75 characters at both ends of the range.
- **Layout.** New core components `.om-prose`, `.om-editorial-list` and `.om-feature` (React `Prose`, `EditorialList`/`EditorialListItem`, `Feature`). The portfolio example now lists projects and essays as editorial lists with one feature panel; no cards. Card remains for genuinely self-contained objects.
- **Cognitive accessibility.** Left-aligned text, a limited measure, generous leading, `data-reading="comfortable"`. The docs state that no typeface alone addresses dyslexia.

Trade-offs: authors who want OS-following dark must opt in; the docs' 120px hero scale is gone; Linux visual baselines (CI) need regenerating with the _Update visual snapshots_ workflow (macOS baselines were updated locally). Manual accessibility review of the new components has not been done.

**ADR-022 · Align with the Orchestral Modernism Brand Guide v0.1.0.** Tyler supplied `Orchestral_Modernism_Brand_Guide.{md,pdf}` and chose the guide where it differs from earlier choices. Changes, superseding the parts of ADR-018 and ADR-021 they touch:

- **Dominant accent per theme.** Editorial's actions, links and secondary buttons are Oxblood (light 700, dark 200/300 steps; contrast validated). The default (personal/professional) stays La Fronz Red, Engineering Petrol, Institutional Olive. La Fronz Red remains the signature; one dominant red per composition.
- **Body and prose are 16–18px.** New primitive `font.size.prose` (fluid 16→18px) replaces `font.size.lg` for `type.prose.size` and Institutional body. `layout.measure-prose` is 36rem, about 60–75 characters at both ends.
- **Motion 150–250ms.** `motion.duration.fast` 150ms, `slow` 250ms. `deliberate` (480ms) stays only as the base for looping indicators.
- **Saira Extra Condensed (optional).** Self-hosted via Fontsource (OFL), weights 500 and 600 for short labels and wayfinding (`.om-wayfinding`, `type.wayfinding.*`). Never for prose.
- **Wordmark.** A one-colour typographic wordmark; the Brass rule was removed from the SVG, the docs header and `brand/03`.

Trade-offs: Editorial consumers see Oxblood actions again; body text is 1px smaller than the ADR-021 range; the Linux visual baselines must be regenerated (ADR-011).

**ADR-023 · Site chrome components (header, footer, section, page header, hero, entry card, tag list, link list).** Requested for the Hugo résumé site (`lafronzt/resume`), where they replaced ad hoc `.site-*`, `.home-hero*`, `.project-card*`, `.chips` and `.social-*` CSS. Core CSS first (`components/site.css`, `components/entry.css`), then thin React wrappers (`site.tsx`); core stays React-free.

- **Header toggle.** All links are visible without JavaScript. `enhanceSiteHeader` (`@lafronzt/core/site-header`, same pattern as the carousel) un-hides a labelled `aria-expanded` button below `md`; Escape closes the menu and restores focus. The menu opens in normal flow, not as an overlay, so no focus trap is needed. Measured header height at 390px: 65px enhanced (was 165px), 113px without JavaScript; 68px at 1280px.
- **Entry card extends Card** (`om-card om-entry-card`, optional `om-card--accent`, `om-carousel__slide`); `TagList` replaces `.chips` and is non-interactive (use the filter group for filtering); `LinkList` icons reuse the ghost icon button.
- **Rule colour.** `site.rule.color` defaults to Oxblood and `site.rule.signature` is La Fronz Red (`--signature` modifiers). _Proposed_ (`brand/08-composition.md`).
- **Print.** The component CSS hides the header and footer in `@media print`, so it works without `.om-print`.

Trade-offs: the no-JavaScript header is still two rows of links at narrow widths (113px); a CSS-only collapse would need `<details>`, which cannot be reset to open at `md` without script.

**ADR-024 · Content patterns and brand-mark icons.** Second batch for the Hugo résumé site: `.om-dl`, `.om-card--link`, EditorialList `compact` and `dated`, `.om-icon-tile` and `.om-media`, `.om-skill-grid` and `.om-check-list`, and `.om-print-header` (in `print.css`). Core CSS first, then React wrappers.

- **Print.** Skills and workflow bullets print as one dot-separated line without icons; dated entries print in one column with the dates inline after the title and without logos, dates column or markers (the PDF text layer is the product for ATS parsers). A wide-tracked, uppercase badge splits into separate glyph runs in the PDF text layer ("R E N E W E D"), so the dated variant resets badge tracking and case in print; the e2e test extracts the PDF text with `pdftotext` and asserts reading order.
- **Whole-card link.** The card itself is the single `<a>` (one tab stop, one focus ring, nothing nested). It has no heading; use it in a labelled `nav`.
- **Logos.** One text line tall (`1lh`), `currentColor`, screen only. The organisation name carries the meaning.
- **Brand marks (option B).** Font Awesome Free Brands (CC BY 4.0) is a build-time devDependency of `@lafronzt/icons`; only 20 extracted marks ship, in an opt-in `@lafronzt/icons/brands` entry with `notices-brands.txt` (the licence text, attribution and a trademark note) and a combined docs notices page. Simple Icons was rejected as the single source because it lacks LinkedIn and AWS, and mixing sources means two licences. 14 more Lucide icons were added to the curated set for the generic icons.
- **Print accent (Proposed).** `.om-print-header`'s top rule uses the print ink; set `--om-print-accent` to tint it.

Limits: the design system can match the print layout but cannot prove that a consumer's own résumé PDF stays at exactly two pages, because the consumer's print overrides decide the size. Re-run the PDF build after adopting the classes.

**ADR-025 · Article header and series.** `.om-article-header` (title, optional source link, visible-labelled topic links, byline) reuses `--om-layout-measure-prose`, the `.om-prose` measure, so the title, topics, series box and body share one edge. Topics are a link variant of `.om-tag-list` (`--links`): no `#` or comma separators, each target at least 24px tall, named by its visible label with `aria-labelledby`. `.om-series` stays a separate component below the header: spacing is set by sibling rules (24px below the header, 32px before the body), its heading defaults to `h2` (the article title is the `h1`; `headingLevel` can change it), and the current part is `aria-current="page"` text. The React `Series` renders nothing with fewer than two parts, as the Hugo source hides it. Quieter topic links and the 24/32px rhythm are _Proposed_.

**ADR-026 · Narrow-screen layout fixes (0.4.3 and 0.4.4).** Found on the résumé site at 320 to 390px. (1) Link tiles fill their grid cells (equal widths, even gaps). (2) A first `.om-section` in `.om-shell__main` suppresses the shell's top padding with `:has()`, so the space above a page title is one section gap; the fallback in a browser without `:has()` is the previous double spacing. (3) Icon-only link lists use square 44px targets with a centered 20px icon. (4) From md the footer's support link and copyright share a text baseline. (5) An enhanced site header lets the brand shrink below md so the Menu button stays on the brand row. (6) The carousel track and controls cancel their focus-ring padding with a negative inline margin. (7) Mobile hero (_Proposed_): actions stack full width and the portrait shows above the heading by `order: -1` only, keeping the heading first in the DOM; the cost is that the headline sits about 100px lower on a phone.
