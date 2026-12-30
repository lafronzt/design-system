import { defineConfig, devices } from '@playwright/test';

const DOCS = 4174;
const STATIC = 4175;

export default defineConfig({
  testDir: 'tests/e2e',
  // Chromium uses platform font rendering. Keep native development and CI baselines separate.
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{platform}/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 60_000,
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.03, animations: 'disabled' } },
  use: {
    baseURL: `http://localhost:${DOCS}`,
    trace: 'retain-on-failure',
    ...devices['Desktop Chrome'],
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: `node scripts/serve.mjs apps/docs/dist ${DOCS}`,
      url: `http://localhost:${DOCS}/`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `node scripts/serve.mjs examples/static-html/dist ${STATIC}`,
      url: `http://localhost:${STATIC}/`,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
