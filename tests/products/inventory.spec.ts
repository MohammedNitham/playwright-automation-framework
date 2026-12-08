import { ALL_PRODUCTS, PRODUCTS } from '@data/products';
import { expect, test } from '@fixtures';
import { type InventoryPage, SortOption } from '@pages/InventoryPage';
import { formatPrice } from '@utils/price';
import { type SortDirection, sortValues } from '@utils/sorting';

test.describe('Product catalogue', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage).toBeOpen();
  });

  test('displays every product with its name, description, price and image', async ({ inventoryPage }) => {
    await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);

    // Soft assertions report every incorrect product in one run instead of stopping at the first.
    for (const product of ALL_PRODUCTS) {
      const item = inventoryPage.product(product.name);
      await expect.soft(item.name).toHaveText(product.name);
      await expect.soft(item.price, `price of "${product.name}"`).toHaveText(formatPrice(product.price));
      await expect.soft(item.description, `description of "${product.name}"`).not.toBeEmpty();
      await expect.soft(item.image, `image of "${product.name}"`).toHaveAttribute('alt', product.name);
      // A broken image has a natural width of 0.
      await expect.soft(item.image, `image of "${product.name}" should load`).not.toHaveJSProperty('naturalWidth', 0);
      await expect.soft(item.addToCartButton).toBeEnabled();
    }
  });

  test.describe('sorting', () => {
    test('lists products by name from A to Z by default', async ({ inventoryPage }) => {
      await expect(inventoryPage.activeSortOption).toHaveText(SortOption.NameAscending);
      await expect(inventoryPage.itemNames).toHaveText(
        sortValues(
          ALL_PRODUCTS.map((product) => product.name),
          'ascending',
        ),
      );
    });

    type ReadValues = (inventoryPage: InventoryPage) => Promise<(string | number)[]>;
    const byName: ReadValues = (inventoryPage) => inventoryPage.getItemNames();
    const byPrice: ReadValues = (inventoryPage) => inventoryPage.getItemPrices();

    const cases: { option: SortOption; readValues: ReadValues; direction: SortDirection }[] = [
      { option: SortOption.NameDescending, readValues: byName, direction: 'descending' },
      { option: SortOption.PriceAscending, readValues: byPrice, direction: 'ascending' },
      { option: SortOption.PriceDescending, readValues: byPrice, direction: 'descending' },
    ];

    for (const { option, readValues, direction } of cases) {
      test(`sorts products by ${option}`, async ({ inventoryPage }) => {
        await inventoryPage.sortBy(option);

        await expect(inventoryPage.activeSortOption).toHaveText(option);
        await expect(inventoryPage.items).toHaveCount(ALL_PRODUCTS.length);
        await expect.poll(() => readValues(inventoryPage), { message: `products sorted by ${option}` }).toBeSorted(direction);
      });
    }

    test('restores A to Z order after sorting Z to A', async ({ inventoryPage }) => {
      await inventoryPage.sortBy(SortOption.NameDescending);
      await inventoryPage.sortBy(SortOption.NameAscending);

      await expect(inventoryPage.activeSortOption).toHaveText(SortOption.NameAscending);
      await expect.poll(() => inventoryPage.getItemNames()).toBeSorted('ascending');
    });
  });

  test.describe('cart actions', () => {
    test('adding products updates the cart badge and button state', { tag: '@smoke' }, async ({ inventoryPage }) => {
      const { backpack, onesie } = PRODUCTS;
      await expect(inventoryPage.header.cartBadge).toBeHidden();

      await inventoryPage.addToCart(backpack.name, onesie.name);

      await expect(inventoryPage.header.cartBadge).toHaveText('2');
      for (const product of [backpack, onesie]) {
        await expect(inventoryPage.product(product.name).removeButton).toBeVisible();
        await expect(inventoryPage.product(product.name).addToCartButton).toBeHidden();
      }
    });

    test('removing products updates the cart badge and button state', async ({ inventoryPage }) => {
      const { bikeLight, fleeceJacket } = PRODUCTS;
      await inventoryPage.addToCart(bikeLight.name, fleeceJacket.name);
      await expect(inventoryPage.header.cartBadge).toHaveText('2');

      await inventoryPage.removeFromCart(bikeLight.name);
      await expect(inventoryPage.header.cartBadge).toHaveText('1');
      await expect(inventoryPage.product(bikeLight.name).addToCartButton).toBeVisible();

      await inventoryPage.removeFromCart(fleeceJacket.name);
      await expect(inventoryPage.header.cartBadge).toBeHidden();
    });
  });
});
