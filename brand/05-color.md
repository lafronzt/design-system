---
title: Color
order: 5
---

# Color

## Brand primitives _(Fixed)_

Nine primitives. **La Fronz Red is the signature. Oxblood is the expression.**

| Token           | Hex       | Role                                                                                                   |
| --------------- | --------- | ------------------------------------------------------------------------------------------------------ |
| La Fronz Red    | `#740000` | Canonical primary brand colour; personal and professional identity (the signature of TylerLaFronz.com) |
| Parchment       | `#F6F0E5` | Page ground (light)                                                                                    |
| Oxblood         | `#681F2D` | Editorial expression: kickers, tinted panels and one feature surface per view (not primary actions)    |
| Carbon          | `#231F20` | Text (light), ground (dark)                                                                            |
| Antique Brass   | `#B58A4B` | Restrained decorative accents: rules, hairlines, small marks. Never a dominant interactive colour      |
| Heritage Olive  | `#4D573A` | Institutional primary, sequential data                                                                 |
| Midnight Petrol | `#253C47` | Engineering primary and dark ground                                                                    |
| Warm Stone      | `#D9CCB8` | Hairlines, quiet surfaces                                                                              |
| Dark Walnut     | `#2F271F` | Reserved (no theme uses it as a surface); use sparingly for illustration or print                      |

Each hue has a 50–950 ramp derived by OKLab mixing (anchors exact). Status and chart-only hues (success, warning, danger, info, plum, terracotta) are derived and not brand colours.

## Two reds _(roles Fixed; token mapping Proposed)_

| Aspect  | La Fronz Red `#740000`                                       | Oxblood `#681F2D`                                          |
| ------- | ------------------------------------------------------------ | ---------------------------------------------------------- |
| Meaning | Authority, heritage, confidence, professional identity       | Sophistication, warmth, luxury, editorial expression       |
| Role    | The **signature**: wordmark, identity marks, default primary | The **expression**: editorial voice, features, pull quotes |
| Tokens  | `--om-color-brand-signature-*`                               | `--om-color-brand-expression-*`                            |

Default brand colour by identity:

| Identity                                             | Colour                                          |
| ---------------------------------------------------- | ----------------------------------------------- |
| Personal and professional (default, no `data-theme`) | La Fronz Red                                    |
| Editorial                                            | Oxblood (expression); actions stay La Fronz Red |
| Engineering                                          | Midnight Petrol                                 |
| Institutional                                        | Heritage Olive                                  |

Both reds are available in **every** theme and mode through the semantic `color.brand.signature.*` and `color.brand.expression.*` groups (`bg`, `bg-hover`, `bg-active`, `fg`, `text`, `subtle`, `border`), so any theme can show either red without new components or themes. Dark mode uses lighter ramp steps (La Fronz 200/300, Oxblood 200/300) because the 700 steps are too dark on dark grounds.

**Never use the two reds against each other where contrast matters.** As solid fills they measure about 1.05:1 in light mode, so neither can carry meaning on the other, and text in one red on a fill of the other fails 4.5:1. Separate them with a neutral surface, and do not put both in one chart. `tokens/contrast-pairs.json` asserts these as expected failures in every theme and mode.

## Layers

1. **Primitive** — raw ramps (`--om-color-fronz-700`, `--om-color-oxblood-700`).
2. **Semantic** — purpose (`--om-color-text-primary`, `--om-color-action-primary-bg`). Components read only these.
3. **Component** — `--om-button-primary-bg`, referencing semantics.

## Rules

- **Antique Brass is not small text on light surfaces.** It measures 2.76:1 on Parchment (below the 4.5:1 text minimum). Use it for rules, large display accents, icons with labels, and as text/actions on dark grounds. A contrast test enforces this.
- Colour is never the only signal: status uses icon + text; charts use direct labels, markers or patterns.
- Hover/active states shift one ramp step; focus uses a 2px ring at ≥3:1 against adjacent colours.
- Dark mode is not inverted light mode: surfaces rise by lightness, shadows are replaced by borders and lighter grounds.

## Verification

`pnpm tokens:contrast` computes WCAG 2.2 ratios for every declared foreground/background pair in all themes and modes (see `tokens/contrast-pairs.json`). Add a pair there whenever a component introduces a combination.

## Readability refinement (ADR-021)

- **Light is the default.** Warm Parchment ground, Carbon text. Dark mode is available and persists when chosen; following the OS is an explicit "System" choice.
- **La Fronz Red is the primary in every theme** for actions and links. Oxblood is expression: kickers, tinted panels and a single deep Oxblood feature surface (`.om-feature`, `color.brand.expression.surface`).
- **Dark mode is Carbon, not walnut.** Surfaces are neutral warm near-black; actions use light La Fronz steps. Engineering dark uses light Petrol steps for links and actions.
- **Brass is decorative.** Rules, hairlines and small marks. Not buttons, not links.
