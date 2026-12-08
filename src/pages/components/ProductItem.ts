import type { Locator } from '@playwright/test';

/**
 * A single product row/card. The same markup is used on the inventory, cart and
 * checkout overview pages, so one component serves all three.
 */
export class ProductItem {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  /** Only rendered on the cart and checkout overview pages. */
  readonly quantity: Locator;
  /** Only rendered on the inventory page. */
  readonly image: Locator;
  readonly addToCartButton: Locator;
  readonly removeButton: Locator;

  constructor(readonly root: Locator) {
    this.name = root.getByTestId('inventory-item-name');
    this.description = root.getByTestId('inventory-item-desc');
    this.price = root.getByTestId('inventory-item-price');
    this.quantity = root.getByTestId('item-quantity');
    this.image = root.getByRole('img');
    this.addToCartButton = root.getByRole('button', { name: 'Add to cart' });
    this.removeButton = root.getByRole('button', { name: 'Remove' });
  }

  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  async remove(): Promise<void> {
    await this.removeButton.click();
  }
}

/** Finds the product item in `items` whose name exactly matches `name`. */
export function findProductItem(items: Locator, name: string): ProductItem {
  return new ProductItem(items.filter({ has: items.page().getByText(name, { exact: true }) }));
}
