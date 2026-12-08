/** Extracts the amount from UI text such as "$29.99" or "Item total: $29.99". */
export function parsePrice(text: string | null): number {
  const match = text?.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) {
    throw new Error(`Could not find a dollar amount in "${text}"`);
  }
  return Number(match[1]);
}

/** Formats an amount the way the application displays it, e.g. 7.5 -> "$7.50". */
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

/** Rounds to whole cents, avoiding floating point noise such as 39.980000000000004. */
export function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export interface OrderTotals {
  subtotal: number;
  tax: number;
  total: number;
}

/** Independently calculates the expected order totals for a list of item prices. */
export function calculateOrderTotals(prices: readonly number[], taxRate: number): OrderTotals {
  const subtotal = roundToCents(prices.reduce((sum, price) => sum + price, 0));
  const tax = roundToCents(subtotal * taxRate);
  return { subtotal, tax, total: roundToCents(subtotal + tax) };
}
