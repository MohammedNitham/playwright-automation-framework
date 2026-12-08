import { PRODUCTS } from '@data/products';
import { expect, test } from '@fixtures';
import { formatPrice } from '@utils/price';

const CART_PRODUCTS = [PRODUCTS.backpack, PRODUCTS.bikeLight, PRODUCTS.fleeceJacket];

test.describe('Shopping cart', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...CART_PRODUCTS.map((product) => product.name));
    await inventoryPage.header.openCart();
    await expect(cartPage).toBeOpen();
  });

  test('contains exactly the products that were added', async ({ cartPage }) => {
    await expect(cartPage.itemNames).toHaveText(CART_PRODUCTS.map((product) => product.name));
    await expect(cartPage.header.cartBadge).toHaveText(String(CART_PRODUCTS.length));
  });

  test('shows the catalogue price and a quantity of 1 for each line item', async ({ cartPage }) => {
    for (const product of CART_PRODUCTS) {
      const item = cartPage.product(product.name);
      await expect.soft(item.price, `price of "${product.name}"`).toHaveText(formatPrice(product.price));
      await expect.soft(item.quantity, `quantity of "${product.name}"`).toHaveText('1');
    }
  });

  test('removing a product updates the cart contents and badge', async ({ cartPage }) => {
    const [removed, ...remaining] = CART_PRODUCTS;

    await cartPage.removeProduct(removed.name);

    await expect(cartPage.itemNames).toHaveText(remaining.map((product) => product.name));
    await expect(cartPage.header.cartBadge).toHaveText(String(remaining.length));
  });

  test('continue shopping returns to the catalogue and keeps the cart', async ({ cartPage, inventoryPage }) => {
    await cartPage.continueShopping();

    await expect(inventoryPage).toBeOpen();
    await expect(inventoryPage.header.cartBadge).toHaveText(String(CART_PRODUCTS.length));
    for (const product of CART_PRODUCTS) {
      await expect(inventoryPage.product(product.name).removeButton).toBeVisible();
    }
  });

  test('checkout opens the customer information step', async ({ cartPage, checkoutInformationPage }) => {
    await cartPage.checkout();

    await expect(checkoutInformationPage).toBeOpen();
  });
});
