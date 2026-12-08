import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';

/** Order confirmation page shown after a successful purchase. */
export class CheckoutCompletePage extends BasePage {
  readonly path = '/checkout-complete.html';
  readonly landmark: Locator;
  readonly header: HeaderComponent;

  readonly confirmationHeader: Locator;
  readonly confirmationText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.landmark = this.pageTitle('Checkout: Complete!');
    this.header = new HeaderComponent(page);
    this.confirmationHeader = page.getByRole('heading', { level: 2 });
    this.confirmationText = page.getByTestId('complete-text');
    this.backHomeButton = page.getByRole('button', { name: 'Back Home' });
  }

  async backHome(): Promise<void> {
    await this.backHomeButton.click();
  }
}
