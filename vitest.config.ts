import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    include: [
      'tests/**/*.test.{ts,tsx}',
      'packages/**/src/**/*.test.{ts,tsx}',
      'skills/**/*.test.mjs',
    ],
    environment: 'jsdom',
    setupFiles: ['tests/setup.ts'],
    testTimeout: 30_000,
    // Token/contrast tests need the Node environment for fs; they opt out via `// @vitest-environment node`.
  },
});
