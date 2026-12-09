import { BasePage } from './BasePage';
import type { CustomerInfo } from '../test-data/types';

/** Covers the three checkout steps: your information → overview → complete */
export class CheckoutPage extends BasePage {
  protected readonly path = '/checkout-step-one.html';

  readonly confirmationHeader = this.page.getByTestId('complete-header');

  async fillCustomerInfo(customer: CustomerInfo): Promise<void> {
    await this.page.getByTestId('firstName').fill(customer.firstName);
    await this.page.getByTestId('lastName').fill(customer.lastName);
    await this.page.getByTestId('postalCode').fill(customer.postalCode);
    await this.page.getByTestId('continue').click();
  }

  async finish(): Promise<void> {
    await this.page.getByTestId('finish').click();
  }
}
