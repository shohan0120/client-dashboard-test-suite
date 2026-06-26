import { test as base } from '@playwright/test';
import { ENV } from '@utils/env';
import { ApiClient } from '@api/api-client';
import { LoginPage } from '@pages/login.page';
import { RegisterPage } from '@pages/register.page';
import { DashboardPage } from '@pages/dashboard.page';
import { CartPage } from '@pages/cart.page';
import { OrderPage } from '@pages/order.page';
import { ThanksPage } from '@pages/thanks.page';
import { OrdersPage } from '@pages/orders.page';

/**
 * Fixtures available to every spec via `import { test, expect } from '@fixtures/test-options'`:
 *
 *  - Page-object fixtures (lazily built from the active `page`) keep specs free of
 *    `new SomePage(page)` boilerplate. Pages that need a runtime id (product /
 *    order detail) are instantiated directly in the spec.
 *  - `api` is an {@link ApiClient} authenticated **once per worker** as the known
 *    user — used both for API tests and for fast state seeding in UI tests (e.g.
 *    add a product to the cart via the API, then assert it in the browser).
 *    Pass `{ auth: false }` to a call to exercise unauthenticated (401) paths.
 */
type PageFixtures = {
  loginPage: LoginPage;
  registerPage: RegisterPage;
  dashboardPage: DashboardPage;
  cartPage: CartPage;
  orderPage: OrderPage;
  thanksPage: ThanksPage;
  ordersPage: OrdersPage;
};

type WorkerFixtures = {
  api: ApiClient;
};

export const test = base.extend<PageFixtures, WorkerFixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  orderPage: async ({ page }, use) => use(new OrderPage(page)),
  thanksPage: async ({ page }, use) => use(new ThanksPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),

  api: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext();
      const client = new ApiClient(context, ENV.apiBaseUrl);
      await client.authenticate(ENV.user.email, ENV.user.password);
      await use(client);
      await context.dispose();
    },
    { scope: 'worker' },
  ],
});

export { expect } from '@playwright/test';
