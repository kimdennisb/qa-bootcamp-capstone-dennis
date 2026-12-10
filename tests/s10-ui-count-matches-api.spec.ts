import { test, expect } from '@playwright/test';
import { ProductListPage } from '../pages/ProductListPage';

const API = 'https://api.practicesoftwaretesting.com';

test('S10 UI count matches the API', async ({ page, request }) => {
    // ask the API what a "hammer" search returns right now
    const response = await request.get(`${API}/products/search?q=hammer`);

    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    //console.log(body)

    expect(body.total).toBeGreaterThan(0);
    expect(body.last_page).toBe(1); // the UI only shows page 1, so all results fit on it
    const expectedNames = body.data.map((product: any) => product.name).sort();

    const productList = new ProductListPage(page);
    await productList.goTo();
    // wait for the first product list to load, so it can't replace my search results later
    await expect(productList.productNames.first()).toBeVisible();
    await productList.search('hammer');

    // same products, and the message shows the API total
    await expect
        .poll(async () => (await productList.getNames()).sort())
        .toEqual(expectedNames);
    await expect(productList.resultMessage).toContainText(`${body.total}`);
});