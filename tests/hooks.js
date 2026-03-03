const { test } = require('@playwright/test');

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    const screenshot = await page.screenshot({ fullPage: true });

    await testInfo.attach('Failure Screenshot', {
      body: screenshot,
      contentType: 'image/png'
    });
  }
});
