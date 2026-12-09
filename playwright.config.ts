import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  // Tests are independent, so they can run in parallel, even inside one file
  fullyParallel: true,
  // Fail the CI build if someone left a test.only in the code
  forbidOnly: isCI,
  // Retry failed tests in CI only, never while developing locally
  retries: isCI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: 'https://www.saucedemo.com',
    // SauceDemo marks its elements with data-test="...", so page.getByTestId() reads that attribute
    testIdAttribute: 'data-test',
    viewport: { width: 1280, height: 800 },
    // Debugging artifacts: a full trace when a test is retried, a screenshot when it fails
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    // 1) Logs in once and saves the cookies to playwright/.auth (see tests/auth.setup.ts)
    { name: 'setup', testMatch: /.*\.setup\.ts/ },
    // 2) The real tests. They wait for "setup" to finish first.
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
      dependencies: ['setup'],
    },
  ],
});
