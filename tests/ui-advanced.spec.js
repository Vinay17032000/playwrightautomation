const { test, expect } = require('@playwright/test');

test.describe('UI Advanced Scenarios', () => {

  test('Table handling', async ({ page }) => {
    await page.goto('https://testautomationpractice.blogspot.com/');
    const rows = page.locator('#productTable tbody tr');
    await expect(rows).toHaveCount(5);
  });

  test('Date picker', async ({ page }) => {
    await page.goto('https://testautomationpractice.blogspot.com/');
    await page.click('#datepicker');
    await page.click("//a[text()='15']");
  });

  test.only('Auto-suggest dropdown', async ({ page }) => {
    await page.goto('https://www.redbus.in/');
    await page.fill("//input[contains(@id,'srcinput')]", 'Delhi');

    const options = await page.$$("//li[contains(@class,'sc-iwsKbI')]//text()[1]");
    for (const option of options) {
      if ((await option.textContent()).includes('Anand Vihar')) {
        await option.click();
        break;
      }
    }
  });

  test('File upload', async ({ page }) => {
    await page.goto('https://davidwalsh.name/demo/multiple-file-upload.php');

    await page.locator('#filesToUpload').setInputFiles([
      'uploadFiles/testfile1.pdf',
      'uploadFiles/testfile2.pdf'
    ]);

    await expect(page.locator('#fileList li')).toHaveCount(2);
  });

});
