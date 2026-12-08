import { ERROR_MESSAGES } from '@data/messages';
import { type Credentials, INVALID_CREDENTIALS, USERNAMES, credentialsFor } from '@data/users';
import { LOGGED_OUT, expect, test } from '@fixtures';

// Login scenarios must start without a session.
test.use({ storageState: LOGGED_OUT });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user logs in and lands on the product catalogue', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(credentialsFor('standard'));

    await expect(inventoryPage).toBeOpen();
    await expect(inventoryPage.items.first()).toBeVisible();
  });

  test('locked-out user is denied access with an explanatory message', async ({ loginPage }) => {
    await loginPage.login(credentialsFor('lockedOut'));

    await expect(loginPage.errorMessage).toHaveText(ERROR_MESSAGES.login.lockedOut);
    await expect(loginPage).toBeOpen();
  });

  test.describe('invalid credentials', () => {
    const cases: { scenario: string; credentials: Credentials }[] = [
      { scenario: 'a wrong password', credentials: INVALID_CREDENTIALS.wrongPassword },
      { scenario: 'an unknown username', credentials: INVALID_CREDENTIALS.unknownUser },
    ];

    for (const { scenario, credentials } of cases) {
      test(`rejects login with ${scenario}`, async ({ loginPage }) => {
        await loginPage.login(credentials);

        await expect(loginPage.errorMessage).toHaveText(ERROR_MESSAGES.login.invalidCredentials);
        await expect(loginPage).toBeOpen();
      });
    }
  });

  test.describe('required fields', () => {
    const cases: { scenario: string; credentials: Credentials; error: string }[] = [
      {
        scenario: 'username and password are empty',
        credentials: { username: '', password: '' },
        error: ERROR_MESSAGES.login.usernameRequired,
      },
      {
        scenario: 'username is empty',
        credentials: { username: '', password: 'any-password' },
        error: ERROR_MESSAGES.login.usernameRequired,
      },
      {
        scenario: 'password is empty',
        credentials: { username: USERNAMES.standard, password: '' },
        error: ERROR_MESSAGES.login.passwordRequired,
      },
    ];

    for (const { scenario, credentials, error } of cases) {
      test(`shows a validation error when ${scenario}`, async ({ loginPage }) => {
        await loginPage.login(credentials);

        await expect(loginPage.errorMessage).toHaveText(error);
        await expect(loginPage).toBeOpen();
      });
    }
  });

  test('anonymous user cannot open a protected page', async ({ loginPage, inventoryPage }) => {
    await inventoryPage.goto();

    await expect(loginPage).toBeOpen();
    await expect(loginPage.errorMessage).toHaveText(ERROR_MESSAGES.login.protectedPage(inventoryPage.path));
  });
});
