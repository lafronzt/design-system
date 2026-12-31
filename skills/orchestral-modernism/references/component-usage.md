# Component usage

Import styles once; React components apply the same `.om-*` classes that plain HTML can use.

| Component                  | React                                                                         | CSS class (core)                                                     | Key rules                                       |
| -------------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------- | ----------------------------------------------- |
| Button                     | `<Button variant size loading leadingIcon>`                                   | `.om-button[--secondary                                              | --ghost                                         | --danger][--sm  | --lg]`                                           | One primary per view; verb+object label; `loading` sets aria-busy |
| Icon button                | `<IconButton label icon>`                                                     | `.om-button--icon`                                                   | `label` required                                |
| Link                       | `<Link external>`                                                             | `.om-link` / bare `<a>`                                              | Underlined; external adds hint                  |
| Input/Textarea/Select      | `<Input mono>`, `<Textarea>`, `<Select options>`                              | `.om-input .om-textarea .om-select`                                  | Wrap in `FormField`; never placeholder-as-label |
| Checkbox/Radio/Switch      | `<Checkbox label>`, `<RadioGroup><RadioItem/></RadioGroup>`, `<Switch label>` | `.om-checkbox .om-radio .om-switch`                                  | Switch = immediate effect; checkbox = submitted |
| FormField                  | `<FormField label hint error required>{(p)=>…}</FormField>`                   | `.om-field`                                                          | Wires id/aria                                   |
| Card                       | `<Card variant interactive>`                                                  | `.om-card[--accent                                                   | --flat                                          | --interactive]` | One level; set heading level with `CardTitle as` |
| Badge                      | `<Badge tone>`                                                                | `.om-badge--*`                                                       | Text always present                             |
| Alert                      | `<Alert tone title>`                                                          | `.om-alert--*`                                                       | danger/warning assertive; others polite         |
| Dialog                     | `<Dialog trigger title description actions>`                                  | `.om-dialog__*` (also native `<dialog class="om-dialog__content">`)  | Requires title; Esc closes                      |
| Tooltip                    | `<Tooltip content>`                                                           | `.om-tooltip`                                                        | Supplementary only                              |
| Tabs                       | `<Tabs label items>`                                                          | `.om-tabs__*`                                                        | Peer views, not page navigation                 |
| Accordion                  | `<Accordion type items>`                                                      | `.om-accordion*` (or `<details>`)                                    |                                                 |
| Dropdown menu              | `<DropdownMenu trigger items>`                                                | `.om-menu__*`                                                        | Actions, not navigation                         |
| Navigation                 | `<Navigation aria-label items>`                                               | `.om-nav*`                                                           | `current` → aria-current                        |
| Breadcrumbs / Pagination   | `<Breadcrumbs>`, `<Pagination>`                                               | `.om-breadcrumbs .om-pagination`                                     |                                                 |
| Table                      | `<Table caption>`                                                             | `.om-table[--hover                                                   | --striped                                       | --compact       | --sticky]`                                       | `th scope`; `.om-num` for numbers                                 |
| Metric                     | `<Metric label value unit delta trend>`                                       | `.om-stat`                                                           | Delta described in words                        |
| Progress                   | `<Progress label value>`                                                      | `.om-progress`                                                       | Named                                           |
| Skeleton / Loading / Empty | `<Skeleton>`, `<LoadingState>`, `<EmptyState>`                                | `.om-skeleton .om-loading .om-empty`                                 | Pair skeleton with status text                  |
| Layout                     | `Container Grid GridItem Stack Cluster Divider PageShell`                     | `.om-container .om-grid .om-stack .om-cluster .om-divider .om-shell` |                                                 |

Non-React: CSS-only components are Button, Link, form controls, Card, Badge, Alert, Table, Metric, Progress, Skeleton, Empty, Nav, Breadcrumbs, Pagination, Accordion (`<details>`), Dialog (`<dialog>`). Tabs/Menu/Tooltip/Select-listbox need React (Radix) or your own headless implementation.

Decorative vs interactive: only elements that do something get button/link styling; decorative flourishes (rules, overlines, accent bars) are non-focusable and `aria-hidden` when they have content.

## Site chrome (Hugo and plain HTML)

`SiteHeader` / `.om-site-header` (accent rule, wordmark, `.om-nav`; `enhanceSiteHeader` adds the narrow-screen toggle), `SiteFooter`, `Section`, `PageHeader`, `Hero`, `EntryCard` (`om-card om-entry-card`), `TagList` (`.om-tag-list`, non-interactive) and `LinkList` (`.om-link-list--icons|inline|tiles`, `rel="me"` preserved). All work without JavaScript. The rule colour defaults to Oxblood (Proposed); add `--signature` for La Fronz Red. Header and footer are hidden in print.

## Content patterns

`DescriptionList` (`.om-dl`, `--side`, `--divided`), `Card variant="link"` (the card is the single link), `EditorialList` `compact` (title + `<time>` rows) and `dated` (experience, education, certifications; logos are one text line, hidden in print), `IconTile` and `Media`, `SkillGrid` (visible label, prints inline) and `CheckList`, and `PrintHeader` (`print.css`). Brand marks come from `@lafronzt/icons/brands` (Font Awesome Free, CC BY 4.0: keep the notices, marks are trademarks); generic icons come from `@lafronzt/icons`.

## Narrow-screen notes

Put the first `.om-section` directly in `.om-shell__main` so the page title gets one section gap. Do not add horizontal margin or padding to `.om-carousel`. Icon-only `.om-link-list--icons` links are 44px squares and `.om-link-list--tiles` links fill their cells. Below md the hero actions stack full width and the portrait shows above the heading (Proposed).
