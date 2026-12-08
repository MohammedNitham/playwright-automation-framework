import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { ProductItem, findProductItem } from './components/ProductItem';

/** Checkout step two: order overview before the purchase is placed. */
export class CheckoutOverviewPage extends BasePage {
  readonly path = '/checkout-step-two.html';
  readonly landmark: Locator;

  readonly items: Locator;
  readonly itemNames: Locator;
  readonly paymentInformation: Locator;
  readonly shippingInformation: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.landmark = this.pageTitle('Checkout: Overview');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.paymentInformation = page.getByTestId('payment-info-value');
    this.shippingInformation = page.getByTestId('shipping-info-value');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
  }

  product(name: string): ProductItem {
    return findProductItem(this.items, name);
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
