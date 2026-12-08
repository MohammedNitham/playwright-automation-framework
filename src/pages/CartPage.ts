import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import { ProductItem, findProductItem } from './components/ProductItem';

export class CartPage extends BasePage {
  readonly path = '/cart.html';
  readonly landmark: Locator;
  readonly header: HeaderComponent;

  readonly items: Locator;
  readonly itemNames: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.landmark = this.pageTitle('Your Cart');
    this.header = new HeaderComponent(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  product(name: string): ProductItem {
    return findProductItem(this.items, name);
  }

  async removeProduct(name: string): Promise<void> {
    await this.product(name).remove();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
