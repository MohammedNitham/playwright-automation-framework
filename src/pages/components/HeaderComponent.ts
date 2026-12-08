import type { Locator, Page } from '@playwright/test';

/** Header shared by all logged-in pages: navigation menu and shopping cart link. */
export class HeaderComponent {
  readonly openMenuButton: Locator;
  readonly logoutLink: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.openMenuButton = page.getByRole('button', { name: 'Open Menu' });
    // The menu entries are anchors with role="button".
    this.logoutLink = page.getByRole('button', { name: 'Logout' });
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  async logout(): Promise<void> {
    await this.openMenuButton.click();
    await this.logoutLink.click();
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
