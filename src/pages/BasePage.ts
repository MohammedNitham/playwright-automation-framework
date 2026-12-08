import type { Locator, Page } from '@playwright/test';

/**
 * Common contract for every page object.
 * `path` and `landmark` let the `toBeOpen()` assertion verify that a page has rendered.
 */
export abstract class BasePage {
  /** URL path relative to `baseURL`. */
  abstract readonly path: string;
  /** An element that is only visible once this page has rendered. */
  abstract readonly landmark: Locator;

  constructor(readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Locates the page title shown in the secondary header of logged-in pages. */
  protected pageTitle(text: string): Locator {
    return this.page.getByTestId('title').filter({ hasText: new RegExp(`^${escapeRegExp(text)}$`) });
  }
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
