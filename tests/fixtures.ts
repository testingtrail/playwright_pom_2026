import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';

/** Where tests/auth.setup.ts saves the logged-in browser state (git-ignored) */
export const STANDARD_USER_STATE = 'playwright/.auth/standard_user.json';

type Pages = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
};

/**
 * Our own `test`: Playwright's test plus one fixture per page object.
 * A test asks for what it needs, e.g. `async ({ loginPage }) => ...`, and gets a
 * fresh instance bound to that test's `page`. No `new LoginPage(page)` in every test.
 */
export const test = base.extend<Pages>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
});

// it is just to have both test and expect in one pla
// instead of having in the spec files
// import { test } from './fixtures';
// import { expect } from '@playwright/test';
// we use just one import import { test, expect, STANDARD_USER_STATE } from './fixtures';
export { expect };
