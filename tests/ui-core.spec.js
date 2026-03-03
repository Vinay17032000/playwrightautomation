require('./hooks');
const { test, expect } = require('@playwright/test');

const LoginPage = require('../pages/LoginPage');
const HomePage = require('../pages/HomePage');
const CartPage = require('../pages/CartPage');

test.describe('UI Core Flow', () => {

  const user = {
    username: 'vinay17',
    password: 'test'
  };

  test.beforeEach(async ({ page }) => {

    const login = new LoginPage(page);

    await login.gotoLoginPage();
    await login.login(user.username, user.password);

    await expect(page.locator('#logout2')).toBeVisible();
  });

  test('Home page validations @sanity', async ({ page }) => {

    await expect(page).toHaveTitle('STORE');
    await expect(page).toHaveURL(/demoblaze/);
  });

});