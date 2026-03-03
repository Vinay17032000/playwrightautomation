// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /*fullyParallel: true,*/
  timeout: 60 * 1000,
  retries: 0,
  workers: 3,

  reporter: [
    /*['monocart-reporter', {
      name: 'Playwright Automation Report',
      outputFile: 'monocart-report/index.html',
      overwrite: true,
      showTrace: false,
      showAttachment: true
    }]
    ['allure-playwright']*/
  ],

  use: {
    baseURL: 'https://www.demoblaze.com/index.html',
    headless: false,
    screenshot: 'off',
    trace: 'off',
    video: 'off'
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome'   // REAL Google Chrome
      }
    }

    /*{
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },*/

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ]
});

