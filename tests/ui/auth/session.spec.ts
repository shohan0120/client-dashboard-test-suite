import { test, expect } from '@fixtures/test-options';
import { ROUTES } from '@data/constants';

test.describe('Session & logout @ui @auth', () => {
  test('CD-SES-01 logout returns to the login page @smoke', async ({ dashboardPage, page }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.nav.signOutButton).toBeVisible();

    await dashboardPage.nav.signOut();

    await expect(page).toHaveURL(/#\/auth\/login/);
    const token = await page.evaluate(() => localStorage.getItem('token'));
    expect(token).toBeNull();
  });

  test('CD-SES-02 keeps the session across a reload', async ({ dashboardPage, page }) => {
    await dashboardPage.goto();
    await expect(dashboardPage.nav.signOutButton).toBeVisible();

    await page.reload();

    await expect(page).toHaveURL(/#\/dashboard/);
    await expect(dashboardPage.nav.signOutButton).toBeVisible();
  });
});

test.describe('Route guards @ui @auth @negative', () => {
  // Guards must be exercised signed-out — opt out of the shared session.
  test.use({ storageState: { cookies: [], origins: [] } });

  for (const [name, route] of [
    ['dashboard', ROUTES.dashboard],
    ['my orders', ROUTES.myOrders],
    ['cart', ROUTES.cart],
  ] as const) {
    test(`CD-SES guard — ${name} redirects to login when signed out`, async ({ page }) => {
      await page.goto(route);
      await expect(page).toHaveURL(/#\/auth\/login/);
    });
  }
});
