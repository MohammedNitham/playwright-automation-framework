import { expect as baseExpect, type ExpectMatcherState, type MatcherReturnType } from '@playwright/test';
import { env } from '../config/env';
import type { BasePage } from '../pages/BasePage';
import { type SortDirection, isSorted, sortValues } from '../utils/sorting';

/**
 * Domain-specific assertions. They produce failure messages that explain *what*
 * went wrong in business terms, which makes CI failures faster to triage.
 */
export const expect = baseExpect.extend({
  /**
   * Asserts that the user is on the given page: the URL matches and the page has rendered.
   * Usage: `await expect(cartPage).toBeOpen();`
   */
  async toBeOpen(this: ExpectMatcherState, received: BasePage, options?: { timeout?: number }) {
    const name = 'toBeOpen';
    const pageName = received.constructor.name;
    let failure: string | undefined;

    try {
      await baseExpect(received.page, `${pageName} URL`).toHaveURL(new URL(received.path, env.baseUrl).href, options);
      await baseExpect(received.landmark, `${pageName} content`).toBeVisible(options);
    } catch (error) {
      failure = error instanceof Error ? error.message : String(error);
    }

    const pass = failure === undefined;
    const message = () =>
      pass
        ? `${this.utils.matcherHint(name, undefined, undefined, { isNot: this.isNot })}\n\n` +
          `Expected NOT to be on ${pageName} (${received.path}), but it is open.`
        : `${this.utils.matcherHint(name, undefined, undefined, { isNot: this.isNot })}\n\n` +
          `Expected ${pageName} (${received.path}) to be open.\n` +
          `Current URL: ${received.page.url()}\n\n${failure}`;

    return { name, pass, message } satisfies MatcherReturnType;
  },

  /**
   * Asserts that a list of strings or numbers is sorted.
   * Usage: `await expect.poll(() => inventoryPage.getItemPrices()).toBeSorted('ascending');`
   */
  toBeSorted(this: ExpectMatcherState, received: (string | number)[], direction: SortDirection) {
    const name = 'toBeSorted';
    const pass = isSorted(received, direction);
    const message = () =>
      `${this.utils.matcherHint(name, undefined, undefined, { isNot: this.isNot })}\n\n` +
      `Expected list ${this.isNot ? 'not ' : ''}to be sorted in ${direction} order.\n` +
      `Expected: ${this.utils.printExpected(sortValues(received, direction))}\n` +
      `Received: ${this.utils.printReceived(received)}`;

    return { name, pass, message, expected: direction, actual: received } satisfies MatcherReturnType;
  },
});

