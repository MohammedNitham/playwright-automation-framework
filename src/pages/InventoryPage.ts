import type { Locator, Page } from '@playwright/test';
import { parsePrice } from '../utils/price';
import { BasePage } from './BasePage';
import { HeaderComponent } from './components/HeaderComponent';
import { ProductItem, findProductItem } from './components/ProductItem';

/** Visible labels of the product sort dropdown. */
export const SortOption = {
  NameAscending: 'Name (A to Z)',
  NameDescending: 'Name (Z to A)',
  PriceAscending: 'Price (low to high)',
  PriceDescending: 'Price (high to low)',
} as const;

export type SortOption = (typeof SortOption)[keyof typeof SortOption];

export class InventoryPage extends BasePage {
  readonly path = '/inventory.html';
  readonly landmark: Locator;
  readonly header: HeaderComponent;

  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly sortDropdown: Locator;
  readonly activeSortOption: Locator;

  constructor(page: Page) {
    super(page);
    this.landmark = this.pageTitle('Products');
    this.header = new HeaderComponent(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.activeSortOption = page.getByTestId('active-option');
  }

  product(name: string): ProductItem {
    return findProductItem(this.items, name);
  }

  async addToCart(...names: string[]): Promise<void> {
    for (const name of names) {
      await this.product(name).addToCart();
    }
  }

  async removeFromCart(name: string): Promise<void> {
    await this.product(name).remove();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  async getItemNames(): Promise<string[]> {
    return this.itemNames.allInnerTexts();
  }

  async getItemPrices(): Promise<number[]> {
    return (await this.itemPrices.allInnerTexts()).map(parsePrice);
  }
}
