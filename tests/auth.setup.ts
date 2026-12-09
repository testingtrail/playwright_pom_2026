import { test as setup, expect, STANDARD_USER_STATE } from './fixtures';
import users from '../test-data/users.json';

// Runs once before the "chromium" project (see `dependencies` in playwright.config.ts).
// It logs in through the UI and saves cookies + localStorage to a file. Tests that
// need a logged-in user load that file with `test.use({ storageState })` and skip the login form.
setup('log in as standard_user', async ({ page, loginPage }) => {
  const user = users.standard_user;

  await loginPage.goto();
  await loginPage.login(user.username, user.password);
  await expect(page).toHaveURL('/inventory.html');

  // it saves in the path 'playwright/.auth/standard_user.json
  // which is in the fixture, Playwright creates that file on every run
  await page.context().storageState({ path: STANDARD_USER_STATE });
});
