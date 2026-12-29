# @lafronzt/tokens

Orchestral Modernism design tokens, generated from DTCG sources in the repository's `tokens/` directory. **Pre-release (0.1.0); not yet published.**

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

Components and product code should read **semantic** tokens, never primitives. Edit `tokens/**/*.json` in the repo; `dist/` is generated.
