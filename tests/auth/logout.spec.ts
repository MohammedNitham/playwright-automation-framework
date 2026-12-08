import { ERROR_MESSAGES } from '@data/messages';
import { expect, test } from '@fixtures';

// Starts authenticated via the storage state saved by `auth.setup.ts`.
test.describe('Logout', () => {
  test('logging out ends the session and returns to the login page', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage).toBeOpen();

    await inventoryPage.header.logout();
    await expect(loginPage).toBeOpen();

    await test.step('protected pages are no longer accessible', async () => {
      await inventoryPage.goto();

      await expect(loginPage).toBeOpen();
      await expect(loginPage.errorMessage).toHaveText(ERROR_MESSAGES.login.protectedPage(inventoryPage.path));
    });
  });
});
