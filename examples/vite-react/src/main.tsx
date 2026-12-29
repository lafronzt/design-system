import { createRoot } from 'react-dom/client';
import '@lafronzt/core/fonts.css';
import '@lafronzt/core/orchestral.css';
import { applyPreference } from '@lafronzt/themes';
import { Alert, Button, Cluster, Container, Metric, Stack } from '@lafronzt/react';

applyPreference({ theme: 'engineering', mode: 'system' });

createRoot(document.getElementById('root')!).render(
  <Container>
    <Stack>
      <h1>Vite + React consumer</h1>
      <Alert tone="success" title="Packages resolved">
        Core CSS, React components and the theme runtime were consumed as packages.
      </Alert>
      <Cluster>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
      </Cluster>
      <Metric label="Build" value="OK" />
    </Stack>
  </Container>,
);
