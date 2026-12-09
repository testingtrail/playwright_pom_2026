import { test, expect } from './fixtures';
import users from '../test-data/users.json'; // static import: typed automatically by TypeScript

// Each row is one negative case. The loop below creates one test per row (data-driven test).
const rejectedLogins = [
  { reason: 'the user is locked out', username: 'locked_out_user', password: 'secret_sauce', error: 'Sorry, this user has been locked out.' },
  { reason: 'the password is wrong', username: 'standard_user', password: 'wrong_password', error: 'Username and password do not match any user in this service' },
  { reason: 'the username is empty', username: '', password: 'secret_sauce', error: 'Username is required' },
  { reason: 'the password is empty', username: 'standard_user', password: '', error: 'Password is required' },
];

test.describe('Login', { tag: '@login' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  // this: page, context, loginPage, inventoryPage comes from the
  // fixture file here export const test = base.extend<Pages> where we can export
  // all page objects as part of Playwright test
  test('customer logs in with valid credentials', { tag: '@smoke' }, async ({ page, context, loginPage, inventoryPage }) => {
    const user = users.standard_user;

    await loginPage.login(user.username, user.password);

    // URL, page title, products listed, session cookie, empty cart
    await expect(page).toHaveURL('/inventory.html');
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'session-username')?.value).toBe(user.username);
    await expect(inventoryPage.cartBadge).toBeHidden();
  });

  for (const { reason, username, password, error } of rejectedLogins) {
    test(`login is rejected when ${reason}`, { tag: ['@negative', '@regression'] }, async ({ page, loginPage }) => {
      await loginPage.login(username, password);

      // SauceDemo prefixes its errors ("Epic sadface: ..."), so we check that the text is contained
      await expect(loginPage.errorMessage).toContainText(error);
      await expect(page).toHaveURL('/');
    });
  }

  test('customer logs out and returns to the login page', { tag: '@regression' }, async ({ page, context, loginPage, inventoryPage }) => {
    const user = users.standard_user;
    await loginPage.login(user.username, user.password);

    await inventoryPage.logout();

    await expect(page).toHaveURL('/');
    await expect(loginPage.loginButton).toBeVisible();
    // now check that the username is not in the cookies
    const cookies = await context.cookies();
    expect(cookies.find((c) => c.name === 'session-username')).toBeUndefined();
  });
});
