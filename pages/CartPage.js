const BasePage = require("../framework/core/basePage");

class CartPage extends BasePage {

  constructor(page) {
    super(page);

    // More stable locator
    this.cartRows = page.locator('#tbodyid tr');
  }

  async isProductPresent(productName) {

    const matchingRow = this.cartRows.filter({
      has: this.page.locator('td').filter({ hasText: productName })
    });

    const count = await matchingRow.count();
    return count > 0;
  }
}

module.exports = CartPage;