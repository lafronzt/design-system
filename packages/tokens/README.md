# @lafronzt/tokens

Orchestral Modernism design tokens, generated from token sources in the repository's `tokens/` directory. **Pre-release (0.1.0); not yet published.**

```css
@import '@lafronzt/tokens/css'; /* all tokens, inside @layer om.tokens */
```

```ts
import { cssVar, tokens } from '@lafronzt/tokens';
cssVar('color.surface.page'); // "var(--om-color-surface-page)"
tokens.primitive.brand['la-fronz-red']; // "#740000"
tokens.primitive.brand.oxblood; // "#681f2d"
```

Also exported: `./css/theme-{editorial,engineering,institutional}.css`, `./css/base.css`, `./json/*`, `./dtcg/*`.

Import a complete, resolved DTCG 2025.10 document via `@lafronzt/tokens/dtcg/editorial-light.tokens.json`. The available families are `base`, `editorial`, `engineering` and `institutional`, each with `light` and `dark`. Fluid dimensions export their upper bound plus a CSS expression in `com.lafronzt.web`; relative tracking exports its numeric ratio with the CSS unit preserved in the same extension. The JS/JSON `component` constants describe base light. Use CSS variables for live theme and mode resolution.

Components and product code should read **semantic** tokens, never primitives. Edit `tokens/**/*.json` in the repo; `dist/` is generated.
