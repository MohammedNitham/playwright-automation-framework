import type { Locator, Page } from '@playwright/test';
import type { CustomerInformation } from '../data/checkout';
import { BasePage } from './BasePage';

/** Checkout step one: customer information form. */
export class CheckoutInformationPage extends BasePage {
  readonly path = '/checkout-step-one.html';
  readonly landmark: Locator;

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.landmark = this.pageTitle('Checkout: Your Information');
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.postalCodeInput = page.getByPlaceholder('Zip/Postal Code');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.errorMessage = page.getByTestId('error');
  }

  async fillCustomerInformation({ firstName, lastName, postalCode }: CustomerInformation): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  /** Fills the form and continues to the order overview. */
  async submit(customer: CustomerInformation): Promise<void> {
    await this.fillCustomerInformation(customer);
    await this.continueButton.click();
  }
}
