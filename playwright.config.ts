import { defineConfig, devices } from '@playwright/test';
import { ENV } from './src/utils/env';

/**
 * Playwright configuration for the Client Dashboard UI + API suite.
 *
 * Project graph:
 *   setup ──▶ ui-chromium      (browser tests, reuse saved storageState)
 *   api                        (independent — authenticates per-worker via the API)
 *
 * The `setup` project logs in once and writes the authenticated storage state to
 * `.auth/user.json`; every UI spec reuses it, so we sign in a single time per run.
 * Guest specs (login / register / route-guards) opt out with an empty storageState.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: ENV.isCI,
  retries: ENV.isCI ? 2 : 0,
  workers: ENV.isCI ? 1 : undefined,
  timeout: 45_000,
  globalTimeout: 30 * 60_000,

  expect: {
    timeout: 10_000,
  },

  reporter: ENV.isCI
    ? [
        ['github'],
        ['./src/reporters/github-summary-reporter.ts', { outputFile: 'test-results/summary.json' }],
        ['html', { open: 'never' }],
        ['list'],
        ['junit', { outputFile: 'test-results/junit.xml' }],
      ]
    : [
        ['./src/reporters/github-summary-reporter.ts', { outputFile: 'test-results/summary.json' }],
        ['html', { open: 'never' }],
        ['list'],
      ],

  use: {
    baseURL: ENV.baseUrl,
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    testIdAttribute: 'data-testid',
  },

  projects: [
    /* 1. Authenticate once and persist the session. */
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    /* 2. Browser tests — reuse the authenticated session by default. */
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      dependencies: ['setup'],
      use: {
        ...devices['Desktop Chrome'],
        storageState: ENV.storageStatePath,
      },
    },

    /* 3. API tests — no browser, no shared storage state. */
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: ENV.apiBaseUrl,
      },
    },
  ],
});
