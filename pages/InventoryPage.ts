import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  protected readonly path = '/inventory.html';

  readonly items = this.page.getByTestId('inventory-item');
  readonly cartBadge = this.page.getByTestId('shopping-cart-badge');

  /** Finds the product card by its visible name and clicks its "Add to cart" button */
  async addProduct(productName: string): Promise<void> {
    await this.items.filter({ hasText: productName }).getByRole('button', { name: 'Add to cart' }).click();
  }

  async openCart(): Promise<void> {
    await this.page.getByTestId('shopping-cart-link').click();
  }

  async logout(): Promise<void> {
    // The menu button has no data-test attribute in SauceDemo, so we use its accessible role + name
    await this.page.getByRole('button', { name: 'Open Menu' }).click();
    await this.page.getByTestId('logout-sidebar-link').click();
  }
}
