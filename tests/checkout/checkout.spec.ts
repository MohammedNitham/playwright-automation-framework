import { type CustomerInformation, DEFAULT_CUSTOMER, ORDER_DETAILS, TAX_RATE, buildCustomer } from '@data/checkout';
import { ERROR_MESSAGES } from '@data/messages';
import { PRODUCTS } from '@data/products';
import { expect, test } from '@fixtures';
import { calculateOrderTotals, formatPrice } from '@utils/price';

const ORDER_PRODUCTS = [PRODUCTS.backpack, PRODUCTS.boltTShirt];
const ORDER_PRODUCT_NAMES = ORDER_PRODUCTS.map((product) => product.name);

test.describe('Checkout', () => {
  // Every checkout scenario starts on step one with the same items in the cart.
  test.beforeEach(async ({ inventoryPage, cartPage, checkoutInformationPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...ORDER_PRODUCT_NAMES);
    await inventoryPage.header.openCart();
    await cartPage.checkout();
    await expect(checkoutInformationPage).toBeOpen();
  });

  test(
    'customer completes a purchase end to end',
    { tag: '@smoke' },
    async ({ checkoutInformationPage, checkoutOverviewPage, checkoutCompletePage }) => {
      await test.step('enter customer information', async () => {
        await checkoutInformationPage.submit(DEFAULT_CUSTOMER);
        await expect(checkoutOverviewPage).toBeOpen();
      });

      await test.step('review the order', async () => {
        await expect(checkoutOverviewPage.itemNames).toHaveText(ORDER_PRODUCT_NAMES);
      });

      await test.step('place the order', async () => {
        await checkoutOverviewPage.finish();
        await expect(checkoutCompletePage).toBeOpen();
        await expect(checkoutCompletePage.confirmationHeader).toHaveText(ORDER_DETAILS.confirmationHeader);
      });
    },
  );

  test.describe('customer information validation', () => {
    const cases: { scenario: string; customer: CustomerInformation; error: string }[] = [
      {
        scenario: 'every field is empty',
        customer: { firstName: '', lastName: '', postalCode: '' },
        error: ERROR_MESSAGES.checkout.firstNameRequired,
      },
      {
        scenario: 'first name is empty',
        customer: buildCustomer({ firstName: '' }),
        error: ERROR_MESSAGES.checkout.firstNameRequired,
      },
      {
        scenario: 'last name is empty',
        customer: buildCustomer({ lastName: '' }),
        error: ERROR_MESSAGES.checkout.lastNameRequired,
      },
      {
        scenario: 'postal code is empty',
        customer: buildCustomer({ postalCode: '' }),
        error: ERROR_MESSAGES.checkout.postalCodeRequired,
      },
    ];

    for (const { scenario, customer, error } of cases) {
      test(`blocks checkout when ${scenario}`, async ({ checkoutInformationPage }) => {
        await checkoutInformationPage.submit(customer);

        await expect(checkoutInformationPage.errorMessage).toHaveText(error);
        await expect(checkoutInformationPage).toBeOpen();
      });
    }
  });

  test('order overview lists the items, delivery details and correct totals', async ({
    checkoutInformationPage,
    checkoutOverviewPage,
  }) => {
    await checkoutInformationPage.submit(DEFAULT_CUSTOMER);
    await expect(checkoutOverviewPage).toBeOpen();

    await expect(checkoutOverviewPage.itemNames).toHaveText(ORDER_PRODUCT_NAMES);
    for (const product of ORDER_PRODUCTS) {
      const item = checkoutOverviewPage.product(product.name);
      await expect.soft(item.price, `price of "${product.name}"`).toHaveText(formatPrice(product.price));
      await expect.soft(item.quantity, `quantity of "${product.name}"`).toHaveText('1');
    }

    await expect(checkoutOverviewPage.paymentInformation).toHaveText(ORDER_DETAILS.paymentInformation);
    await expect(checkoutOverviewPage.shippingInformation).toHaveText(ORDER_DETAILS.shippingInformation);

    // Totals are calculated independently from the catalogue data, not read back from the UI.
    const expected = calculateOrderTotals(
      ORDER_PRODUCTS.map((product) => product.price),
      TAX_RATE,
    );
    await expect(checkoutOverviewPage.subtotalLabel).toHaveText(`Item total: ${formatPrice(expected.subtotal)}`);
    await expect(checkoutOverviewPage.taxLabel).toHaveText(`Tax: ${formatPrice(expected.tax)}`);
    await expect(checkoutOverviewPage.totalLabel).toHaveText(`Total: ${formatPrice(expected.total)}`);
  });

  test('confirmation is shown, the cart is emptied and the user can return to the catalogue', async ({
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
    inventoryPage,
  }) => {
    await checkoutInformationPage.submit(DEFAULT_CUSTOMER);
    await checkoutOverviewPage.finish();

    await expect(checkoutCompletePage).toBeOpen();
    await expect(checkoutCompletePage.confirmationHeader).toHaveText(ORDER_DETAILS.confirmationHeader);
    await expect(checkoutCompletePage.confirmationText).toHaveText(ORDER_DETAILS.confirmationText);
    await expect(checkoutCompletePage.header.cartBadge).toBeHidden();

    await checkoutCompletePage.backHome();

    await expect(inventoryPage).toBeOpen();
    await expect(inventoryPage.header.cartBadge).toBeHidden();
    await expect(inventoryPage.product(PRODUCTS.backpack.name).addToCartButton).toBeVisible();
  });
});
