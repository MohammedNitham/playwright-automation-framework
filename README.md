# Playwright Test Automation Framework

[![Playwright Tests](https://github.com/MohammedNitham/playwright-automation-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/MohammedNitham/playwright-automation-framework/actions/workflows/playwright.yml)

End-to-end test automation framework for the [Sauce Demo](https://www.saucedemo.com/) web shop, built with **Playwright**, **TypeScript** and the **Page Object Model**. It covers the core customer journey (authentication, product browsing, cart and checkout) and runs cross-browser in Chromium, Firefox and WebKit, locally and in GitHub Actions.

---

## Table of contents

1. [Project overview](#project-overview)
2. [Framework architecture](#framework-architecture)
3. [Technology stack](#technology-stack)
4. [Folder structure](#folder-structure)
5. [Installation](#installation)
6. [Running tests](#running-tests)
7. [Running specific tests](#running-specific-tests)
8. [Browser execution](#browser-execution)
9. [Reports and debugging](#reports-and-debugging)
10. [CI/CD](#cicd)
11. [Implemented test scenarios](#implemented-test-scenarios)
12. [Test report screenshot](#test-report-screenshot)
13. [Future improvements](#future-improvements)

---

## Project overview

| | |
|---|---|
| **Application under test** | https://www.saucedemo.com (React single-page web shop maintained by Sauce Labs for test practice) |
| **Test type** | UI end-to-end, black-box, requirement-based |
| **Scope** | Login and logout, product catalogue and sorting, shopping cart, checkout |
| **Suite size** | 29 test cases × 3 browsers = 87 executions, plus 1 authentication setup step |
| **Browsers** | Chromium, Firefox, WebKit (Safari engine) |

Each test validates one user-facing requirement, runs in its own isolated browser context and can run on its own in any order.

## Framework architecture

```
            ┌──────────────────────────── tests/ ────────────────────────────┐
            │  auth/  products/  cart/  checkout/   (what is being verified)  │
            └───────────────┬────────────────────────────────────────────────┘
                            │ import { test, expect } from '@fixtures'
            ┌───────────────▼──────────── src/fixtures ──────────────────────┐
            │  test   = Playwright test + page-object fixtures               │
            │  expect = Playwright expect + custom matchers                  │
            └──────┬─────────────────────────┬───────────────────────────────┘
                   │                         │
   ┌───────────────▼─── src/pages ───┐   ┌───▼──── src/data ─────┐  ┌── src/utils ──┐
   │ BasePage                        │   │ users, products,      │  │ price, sorting│
   │  ├─ LoginPage, InventoryPage …  │   │ checkout, messages    │  │ helpers       │
   │  └─ components/ Header, Product │   │ (test oracle)         │  └───────────────┘
   └─────────────────────────────────┘   └───────────────────────┘
                   │                                         src/config/env.ts
                   ▼                                   (base URL, secrets, paths)
           Application under test
```

### Design decisions

| Concern | Approach |
|---|---|
| **Page Object Model** | Each page class exposes `Locator`s and user-level actions (`login()`, `addToCart()`, `checkout()`). Page objects hold no assertions, so tests decide what to verify. |
| **Reusable components** | `HeaderComponent` (menu, logout, cart badge) and `ProductItem` (product card or row) are composed into pages. `ProductItem` is shared by the inventory, cart and checkout overview, which use the same markup. |
| **Fixtures** | `src/fixtures/index.ts` extends Playwright's `test` with page-object fixtures, so specs ask for `{ cartPage }` instead of creating objects by hand. |
| **Authentication reuse** | The `setup` project logs in once through the UI and saves `storageState`. Browser projects start already authenticated, which keeps login steps out of unrelated tests. Login specs opt out with `test.use({ storageState: LOGGED_OUT })`. |
| **Test isolation** | Every test gets a fresh browser context. The saved session contains no cart data, because the app keeps the cart in `localStorage` and the state is captured right after login. Tests share no state and run `fullyParallel`. |
| **Locators** | User-facing locators first (`getByRole`, `getByPlaceholder`), then the app's dedicated `data-test` attributes via `getByTestId` (`testIdAttribute: 'data-test'`). No CSS chains, XPath or index-based selectors. |
| **Waiting** | Only web-first assertions (`toHaveText`, `toBeVisible`, `expect.poll`) and Playwright auto-waiting. There are no `waitForTimeout` calls, and the lint rule `playwright/no-wait-for-timeout` enforces this. |
| **Test data** | Expected catalogue, users, customer data and messages live in `src/data` and act as an independent test oracle. For example, order totals are calculated from catalogue prices and the tax rate, not read back from the UI. |
| **Custom assertions** | `expect(page).toBeOpen()` checks the URL **and** that the page has rendered, with a message naming the page. `expect(list).toBeSorted('ascending')` prints the expected and actual order. |
| **Configuration** | `playwright.config.ts` holds timeouts, reporters, artifacts and projects. `src/config/env.ts` provides typed environment access and fails fast if a required secret is missing. |
| **Data-driven tests** | Validation scenarios (invalid login, missing checkout fields, sort options) are table-driven loops that each produce an individually named test. |
| **Secrets** | No passwords in source control. `SAUCE_PASSWORD` comes from a git-ignored `.env` locally and from a GitHub Actions secret in CI. |

## Technology stack

| Tool | Purpose |
|---|---|
| [Playwright Test](https://playwright.dev) 1.65 | Browser automation, test runner, fixtures, tracing, reporting |
| TypeScript 6 (strict) | Static typing for page objects, fixtures and test data |
| Node.js 22 (≥ 20 supported) | Runtime |
| dotenv | Local environment variable loading |
| ESLint + typescript-eslint + eslint-plugin-playwright | Static analysis and Playwright best-practice rules |
| GitHub Actions | Continuous integration across a browser matrix |

## Folder structure

```
playwright-automation-framework/
├── .github/workflows/
│   └── playwright.yml             # CI: type check, lint, cross-browser E2E, artifacts
├── docs/images/
│   └── html-report.png            # Screenshot of a real HTML report
├── src/
│   ├── config/
│   │   └── env.ts                 # Typed env vars (BASE_URL, SAUCE_PASSWORD), storage-state path
│   ├── data/
│   │   ├── checkout.ts            # Customer builder, tax rate, order details
│   │   ├── messages.ts            # Expected error messages
│   │   ├── products.ts            # Expected product catalogue (names, prices)
│   │   └── users.ts               # Test accounts and invalid credential sets
│   ├── fixtures/
│   │   ├── index.ts               # test = base test + page-object fixtures
│   │   └── matchers.ts            # Custom matchers: toBeOpen, toBeSorted
│   ├── pages/
│   │   ├── components/
│   │   │   ├── HeaderComponent.ts # Burger menu, logout, cart link and badge
│   │   │   └── ProductItem.ts     # Product card/row used on several pages
│   │   ├── BasePage.ts
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── CartPage.ts
│   │   ├── CheckoutInformationPage.ts
│   │   ├── CheckoutOverviewPage.ts
│   │   └── CheckoutCompletePage.ts
│   └── utils/
│       ├── price.ts               # Parse/format prices, calculate order totals
│       └── sorting.ts             # Sort helpers used by the toBeSorted matcher
├── tests/
│   ├── auth.setup.ts              # Logs in once and saves the session
│   ├── auth/
│   │   ├── login.spec.ts
│   │   └── logout.spec.ts
│   ├── products/
│   │   └── inventory.spec.ts
│   ├── cart/
│   │   └── cart.spec.ts
│   └── checkout/
│       └── checkout.spec.ts
├── .env.example                   # Template for local configuration
├── .nvmrc                         # Node.js version used locally and in CI
├── eslint.config.mjs
├── playwright.config.ts
├── tsconfig.json                  # Strict mode + path aliases (@fixtures, @pages/*, ...)
└── package.json
```

## Installation

**Prerequisites:** Node.js 20 or newer (22 recommended, see `.nvmrc`) and Git.

```bash
# 1. Clone the repository
git clone https://github.com/MohammedNitham/playwright-automation-framework.git
cd playwright-automation-framework

# 2. Install dependencies (exact versions from package-lock.json)
npm ci

# 3. Install the Playwright browsers
npx playwright install --with-deps    # --with-deps also installs OS libraries (Linux)

# 4. Configure the environment
cp .env.example .env                  # Windows PowerShell: Copy-Item .env.example .env
```

Open `.env` and set `SAUCE_PASSWORD`. Sauce Demo shows the shared password for its demo accounts on its login page under **"Password for all users"**.

| Variable | Required | Default | Description |
|---|---|---|---|
| `SAUCE_PASSWORD` | yes | none | Password of the Sauce Demo test accounts |
| `BASE_URL` | no | `https://www.saucedemo.com` | Run the suite against another deployment |
| `CI` | no | unset | Set automatically by CI. Enables retries, `forbidOnly`, and the GitHub and JUnit reporters |

## Running tests

```bash
npm test                 # Full suite, all browsers, headless
npm run test:smoke       # Only tests tagged @smoke (critical path)
npm run test:headed      # Chromium with a visible browser window
npm run test:ui          # Playwright UI mode: watch, time-travel, pick tests
npm run test:debug       # Step through with the Playwright Inspector
npm run check            # TypeScript type check + ESLint
```

## Running specific tests

```bash
# A single spec file
npx playwright test tests/checkout/checkout.spec.ts

# A whole feature folder
npx playwright test tests/auth

# Tests whose title matches a pattern
npx playwright test -g "sorts products"

# One test by file and line number
npx playwright test tests/cart/cart.spec.ts:15

# Combine with a browser
npx playwright test tests/products --project=firefox
```

## Browser execution

Each browser is a Playwright project that depends on the `setup` (login) project.

```bash
npm run test:chromium    # npx playwright test --project=chromium
npm run test:firefox     # npx playwright test --project=firefox
npm run test:webkit      # npx playwright test --project=webkit

# Several browsers at once
npx playwright test --project=chromium --project=webkit
```

Tests run headless by default (`headless: true` in the config), which is also what CI uses. Add `--headed` to watch a run locally.

## Reports and debugging

Every run produces an HTML report in `playwright-report/`.

```bash
npm run report           # Opens the last HTML report (npx playwright show-report)
```

When a test fails, Playwright keeps the following in `test-results/<test-name>/` and attaches it to the HTML report:

| Artifact | Setting |
|---|---|
| Screenshot | `screenshot: 'only-on-failure'` |
| Trace (DOM snapshots, network, console, actions) | `trace: 'retain-on-failure'` |
| Video | `video: 'retain-on-failure'` |
| Error context (page accessibility snapshot) | automatic |

Open a trace in the Trace Viewer:

```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```

Failure messages explain the failure in business terms. For example, the `toBeOpen()` matcher reports:

```
Error: expect(received).toBeOpen(expected)
Expected CartPage (/cart.html) to be open.
Current URL: https://www.saucedemo.com/inventory.html
```

## CI/CD

Workflow: [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)

| | |
|---|---|
| **Triggers** | Push to `main`, pull requests targeting `main`, manual run (`workflow_dispatch`) |
| **Job 1: Type check & lint** | `npm ci` → `tsc --noEmit` → `eslint`. Fails fast before any browser starts. |
| **Job 2: E2E (matrix)** | Runs separately and in parallel for `chromium`, `firefox` and `webkit`: `npm ci` → install the browser with OS dependencies → `playwright test --project=<browser>` |
| **Artifacts** | `playwright-report-<browser>` (HTML report) and `test-results-<browser>` (screenshots, traces, videos, JUnit XML), kept for 14 days and uploaded even when tests fail |
| **Status** | A failing test makes the Playwright command exit non-zero, which fails the job and the workflow. `fail-fast: false` lets the other browsers finish so all failures are visible. |
| **Flakiness** | In CI each failed test is retried once. A test that passes on retry is reported as **flaky** instead of being silently hidden. |
| **Concurrency** | A newer push to the same branch cancels the run already in progress. |

### Required repository secret

The workflow reads the demo password from a repository secret:

1. GitHub → repository → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**
2. Name: `SAUCE_PASSWORD`, Value: the password shown on the Sauce Demo login page.

Or with the GitHub CLI: `gh secret set SAUCE_PASSWORD`.

> Pull requests from forks do not receive repository secrets, so their E2E jobs fail with a clear `Missing required environment variable "SAUCE_PASSWORD"` message.

To view results, open **Actions** → a workflow run → **Artifacts** → download `playwright-report-<browser>`, unzip it, and run `npx playwright show-report <folder>`.

## Implemented test scenarios

29 test cases, each run in Chromium, Firefox and WebKit. Tests tagged `@smoke` form the critical-path subset.

### Authentication: `tests/auth/`

| # | Scenario | Verifies |
|---|---|---|
| 1 | Standard user logs in `@smoke` | Redirect to the product catalogue and products rendered |
| 2 | Locked-out user | Access denied with the lock-out message, user stays on login |
| 3–4 | Invalid credentials (wrong password, unknown username) | Generic "do not match" error, no login |
| 5–7 | Empty fields (both empty, username empty, password empty) | Correct "required" validation message for each case |
| 8 | Anonymous access to a protected page | Redirect to login with an explanatory error |
| 9 | Logout `@smoke` | Return to login, and protected pages are no longer accessible afterwards |

### Product management: `tests/products/inventory.spec.ts`

| # | Scenario | Verifies |
|---|---|---|
| 10 | Catalogue display | All 6 products with the expected name, price, non-empty description, correct image alt text, image actually loaded, and an enabled "Add to cart" button (soft assertions report every defect in one run) |
| 11 | Default sort | Name A → Z is active by default and the order matches the catalogue |
| 12 | Sort Name Z → A | Names in descending order |
| 13 | Sort Price low → high | Prices in ascending order |
| 14 | Sort Price high → low | Prices in descending order |
| 15 | Sort Z → A then A → Z | Ascending order is restored |
| 16 | Add products to cart `@smoke` | Cart badge count updates and buttons switch to "Remove" |
| 17 | Remove products from cart | Badge decrements and then disappears, and the button switches back to "Add to cart" |

### Shopping cart: `tests/cart/cart.spec.ts`

| # | Scenario | Verifies |
|---|---|---|
| 18 | Cart contents | Exactly the added products, in order, and the badge matches |
| 19 | Prices and quantities | Each line item shows the catalogue price and a quantity of 1 |
| 20 | Remove from cart | Contents and badge update |
| 21 | Continue shopping | Returns to the catalogue and the cart is preserved |
| 22 | Navigate to checkout | Opens the customer information step |

### Checkout: `tests/checkout/checkout.spec.ts`

| # | Scenario | Verifies |
|---|---|---|
| 23 | Complete purchase end to end `@smoke` | Information → overview → finish → confirmation, as labelled `test.step`s |
| 24–27 | Required customer information (all empty, first name, last name, postal code) | Specific validation error for each, and the user stays on step one |
| 28 | Order overview | Items, prices, quantities, payment and shipping info, and subtotal, 8 % tax and total calculated independently from catalogue prices |
| 29 | Order confirmation | Confirmation header and text, cart emptied, "Back Home" returns to an empty-cart catalogue |

## Test report screenshot

HTML report from a full local run (88 passed: 29 tests × 3 browsers + setup):

![Playwright HTML report](docs/images/html-report.png)

## Future improvements

- **Visual regression:** `toHaveScreenshot()` baselines for key pages, generated in the CI container for consistent rendering.
- **Accessibility checks:** integrate `@axe-core/playwright` to fail on WCAG violations.
- **Known-defect users:** cover `problem_user`, `error_user`, `visual_user` and `performance_glitch_user` to show defect detection and performance budgets.
- **Mobile viewports:** add `Pixel 7` / `iPhone 15` projects for responsive checks.
- **Report merging:** use the `blob` reporter and `merge-reports` to publish one combined HTML report (for example to GitHub Pages).
- **Sharding:** add `--shard` to the CI matrix as the suite grows.
- **Scheduled runs:** a nightly `schedule:` trigger to catch environment drift between commits.
- **Test management:** link tests to requirements or tickets with Playwright annotations.
