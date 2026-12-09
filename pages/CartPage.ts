import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  protected readonly path = '/cart.html';

  readonly items = this.page.getByTestId('inventory-item');

  async checkout(): Promise<void> {
    await this.page.getByTestId('checkout').click();
  }
}
