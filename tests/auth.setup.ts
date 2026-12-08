import { STORAGE_STATE } from '@config/env';
import { credentialsFor } from '@data/users';
import { LOGGED_OUT, expect, test as setup } from '@fixtures';

// Runs once before the browser projects. Logging in through the real UI here lets the
// other specs start already authenticated without repeating the login steps.
setup.use({ storageState: LOGGED_OUT });

setup('authenticate as the standard user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(credentialsFor('standard'));
  await expect(inventoryPage).toBeOpen();

  await page.context().storageState({ path: STORAGE_STATE });
});
