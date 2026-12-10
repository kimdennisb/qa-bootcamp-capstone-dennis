import { Page, Locator } from '@playwright/test';

export class ProductListPage {
  readonly page: Page;
  readonly productNames: Locator;
  readonly searchBox: Locator;
  readonly searchButton: Locator;
  readonly resultMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productNames = page
      .getByRole('link')
      .filter({ has: page.getByRole('heading', { level: 5 }) })
      .getByRole('heading', { level: 5 });
    this.searchBox = page.getByRole('textbox', { name: 'Search' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.resultMessage = page.getByText(/products? found/i);
  }

  async goTo() {
    await this.page.goto('https://practicesoftwaretesting.com/');
  }

  async search(term: string) {
    await this.searchBox.fill(term);
    await this.searchButton.click();
  }

  async getNames() {
    const names = await this.productNames.allTextContents();
    return names.map((name) => name.trim());
  }
}