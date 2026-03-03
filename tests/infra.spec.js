const { test, expect, chromium } = require('@playwright/test');

test.describe.configure({ mode: 'parallel' });

test('Multiple browser contexts', async ({ browser }) => {
  const context1 = await browser.newContext();
  const context2 = await browser.newContext();

  const page1 = await context1.newPage();
  const page2 = await context2.newPage();

  await page1.goto('https://www.demoblaze.com/');
  await page2.goto('https://www.demoblaze.com/');

  expect(browser.contexts().length).toBe(2);
});

test('New window handling', async ({ page, context }) => {
  await page.goto('https://opensource-demo.orangehrmlive.com/');
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    page.click('a[href*="orangehrm"]')
  ]);
  await expect(newPage).toHaveTitle(/OrangeHRM/);
});

test.skip('Skipped test example', async () => {});

test('Slow test example', async ({ page }) => {
  test.slow();
  await page.goto('https://www.demoblaze.com/');
});
