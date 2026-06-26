import { Locator, Page } from '@playwright/test';
import { BasePage } from '@pages/base.page';
import { ROUTES } from '@data/constants';

/**
 * `#/dashboard/dash` — the shop home: a filter sidebar (search, price range,
 * category / sub-category / audience checkboxes) and a paginated product grid.
 *
 * The sidebar is rendered **twice** (a hidden mobile copy and the visible desktop
 * copy), so every filter control is narrowed with `.filter({ visible: true })` to
 * avoid strict-mode violations. Product cards (`.card`) are not duplicated.
 *
 * Checkbox inputs share `for="cat"` and have no accessible name; each sits in a
 * `.form-group` next to a `<label>` whose text is the filter value, so we locate
 * the group by its exact label text (which also disambiguates `shirts` from
 * `t-shirts` and `men` from `women`).
 */
export class DashboardPage extends BasePage {
  readonly searchInput: Locator;
  readonly minPriceInput: Locator;
  readonly maxPriceInput: Locator;
  readonly productCards: Locator;
  readonly resultsCount: Locator;
  readonly pagination: Locator;

  constructor(page: Page) {
    super(page, ROUTES.dashboard);
    this.searchInput = page.getByPlaceholder('search').filter({ visible: true });
    this.minPriceInput = page.getByPlaceholder('Min Price').filter({ visible: true });
    this.maxPriceInput = page.getByPlaceholder('Max Price').filter({ visible: true });
    this.productCards = page.locator('.card');
    this.resultsCount = page.getByText(/Showing\s+\d+\s+results/);
    this.pagination = page.getByRole('list', { name: 'Pagination' });
  }

  /** The checkbox in the visible filter panel whose label is exactly `value`. */
  filterCheckbox(value: string): Locator {
    return this.page
      .locator('.form-group')
      .filter({ has: this.page.getByText(value, { exact: true }) })
      .filter({ visible: true })
      .getByRole('checkbox');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
  }

  async filterByCategory(category: string): Promise<void> {
    await this.filterCheckbox(category).check();
  }

  async filterBySubCategory(sub: string): Promise<void> {
    await this.filterCheckbox(sub).check();
  }

  async filterByAudience(audience: string): Promise<void> {
    await this.filterCheckbox(audience).check();
  }

  async setPriceRange(min: number, max: number): Promise<void> {
    await this.minPriceInput.fill(String(min));
    await this.maxPriceInput.fill(String(max));
  }

  /** A product card by (case-insensitive) name — matches raw DOM text, so it is
   *  unaffected by the cards' CSS uppercase transform. */
  card(name: string): Locator {
    return this.productCards.filter({ hasText: name });
  }

  async openProduct(name: string): Promise<void> {
    await this.card(name).getByRole('button', { name: 'View' }).click();
  }

  /** Adds a product to the cart, waiting for the add-to-cart request to commit
   *  so a subsequent cart navigation reliably reflects it. */
  async addToCart(name: string): Promise<void> {
    await Promise.all([
      this.page.waitForResponse(
        (res) => res.url().includes('/user/add-to-cart') && res.request().method() === 'POST',
      ),
      this.card(name).getByRole('button', { name: 'Add To Cart' }).click(),
    ]);
  }
}
