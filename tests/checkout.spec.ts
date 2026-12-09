import { test, expect, STANDARD_USER_STATE } from './fixtures';
import customers from '../test-data/customers.json';

test.describe('Checkout', { tag: '@checkout' }, () => {
  // Start every test already logged in: reuse the browser state saved by 
  // tests/auth.setup.ts, A context only starts logged in if you load the file
  // that's why when you use login spec is not already logged in as it is not using
  // that storateState
  test.use({ storageState: STANDARD_USER_STATE });

  test.beforeEach(async ({ inventoryPage }) => {
    // the goto() methond is inheritd from base class
    // resolved against `baseURL` in playwright.config.ts
    await inventoryPage.goto();
  });

  test('customer completes a purchase of one product', { tag: '@smoke' }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    // test.step groups actions under readable names in the report and trace viewer
    await test.step('add a product and open the cart', async () => {
      await inventoryPage.addProduct('Sauce Labs Backpack');
      await inventoryPage.openCart();
      await expect(cartPage.items).toHaveCount(1);
    });

    await test.step('check out and finish the order', async () => {
      await cartPage.checkout();
      // send information from ../test-data/customers.json
      await checkoutPage.fillCustomerInfo(customers.ada);
      await checkoutPage.finish();
    });

    await expect(checkoutPage.confirmationHeader).toHaveText('Thank you for your order!');
  });

  test('cart badge shows how many products were added', { tag: '@regression' }, async ({ inventoryPage }) => {
    await inventoryPage.addProduct('Sauce Labs Backpack');
    await inventoryPage.addProduct('Sauce Labs Bike Light');

    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('checkout requires the customer first name', { tag: ['@negative', '@regression'] }, async ({ inventoryPage, cartPage, checkoutPage }) => {
    await inventoryPage.addProduct('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.checkout();

    // Same customer, but without a first name
    // ... is a spread operator, so it creates an object with the first element
    // being all the customer info, and the second element an empty firstName
    // so it overwrites that one property.
    await checkoutPage.fillCustomerInfo({ ...customers.ada, firstName: '' });

    await expect(checkoutPage.errorMessage).toContainText('First Name is required');
  });
});
