const BasePage = require("../framework/core/basePage");

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginLink = page.locator("#login2-br");
    //this.loginLink = page.locator("#login2");
    this.usernameInput = page.locator("#loginusername");
    this.passwordInput = page.locator("#loginpassword");
    this.loginButton = page.getByRole("button", { name: "Log in" });
  }

  async gotoLoginPage() {
    await this.page.goto("https://www.demoblaze.com/index.html");
  }

  async login(username, password) {
    await this.safeClick(this.loginLink, "Login link");
    await this.safeFill(this.usernameInput, username, "Username input field");
    await this.safeFill(this.passwordInput, password, "Password input field");
    await this.safeClick(this.loginButton, "Log in button");
  }
}

module.exports = LoginPage;
