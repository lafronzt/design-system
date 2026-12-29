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
