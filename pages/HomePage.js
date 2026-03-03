const BasePage = require("../framework/core/basePage");

class HomePage extends BasePage {

  constructor(page) {
    super(page);

    // Use Locator API
    this.productLinks = page.locator('#tbodyid h4 a');
    this.addToCartButton = page.getByRole('link', { name: 'Add to cart' });
    this.cartLink = page.locator('#cartur');
  }

  async addProductToCart(productName) {

    // Filter locator instead of using $$
    const product = this.productLinks.filter({
      hasText: productName
    });

    await this.safeClick(product, `Product link: ${productName}`);

    // Handle dialog safely (once)
    this.page.once('dialog', async dialog => {
      if (dialog.message().includes('added')) {
        await dialog.accept();
      }
    });

    await this.safeClick(this.addToCartButton, 'Add to cart button');
  }

  async gotoCart() {
    await this.safeClick(this.cartLink, 'Cart navigation link');
  }
}

module.exports = HomePage;