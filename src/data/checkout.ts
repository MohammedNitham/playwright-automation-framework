export interface CustomerInformation {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/** Fictional customer used for checkout. Not real personal data. */
export const DEFAULT_CUSTOMER: CustomerInformation = {
  firstName: 'Alex',
  lastName: 'Tester',
  postalCode: '10001',
};

/** Returns a customer with selected fields overridden, e.g. `buildCustomer({ lastName: '' })`. */
export function buildCustomer(overrides: Partial<CustomerInformation> = {}): CustomerInformation {
  return { ...DEFAULT_CUSTOMER, ...overrides };
}

/** Sales tax rate the application applies to the item total. */
export const TAX_RATE = 0.08;

export const ORDER_DETAILS = {
  paymentInformation: 'SauceCard #31337',
  shippingInformation: 'Free Pony Express Delivery!',
  confirmationHeader: 'Thank you for your order!',
  confirmationText: 'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
} as const;
