# @lafronzt/react

React 18+ components for Orchestral Modernism. Thin, typed wrappers over `@lafronzt/core` CSS; complex behaviour (dialog, menu, tabs, accordion, tooltip, switch, checkbox, radio) is built on [Radix UI](https://www.radix-ui.com) primitives.

```tsx
import '@lafronzt/core/fonts.css';
import '@lafronzt/core/orchestral.css';
import { Button, Alert } from '@lafronzt/react';

export const Example = () => (
  <>
    <Alert tone="success" title="Saved">
      Your changes are live.
    </Alert>
    <Button variant="secondary">Cancel</Button>
  </>
);
```

`react` and `react-dom` are peer dependencies. Components are SSR-safe. Set `data-theme` on `<html>` (see `@lafronzt/themes`). Component documentation, props and keyboard behaviour live on the docs site.

### Scoped themes and overlays

The default portal target is the document body. When you theme a subtree, pass a dedicated element inside that subtree as `portalContainer` to Dialog, DropdownMenu, Tooltip or Select. Place the portal root outside clipping and transformed ancestors and keep it mounted while the overlay is open. If using a React ref, pass the element after it mounts.

PageShell shows its navigation above the content on narrow screens and moves it to the sidebar at the large breakpoint. Use `mainId` to customize the skip link destination.
