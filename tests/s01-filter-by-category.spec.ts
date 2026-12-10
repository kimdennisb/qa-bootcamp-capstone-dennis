import { test, expect } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';

test('S01 filter by category returns only products from that category', async ({ request }) => {
    // get the Pliers subcategory id from the tree, I don't hardcode it
    const treeResponse = await request.get(`${API}/categories/tree`);
    expect(treeResponse.status()).toBe(200);
    const tree = await treeResponse.json();
    const pliers = tree
        .flatMap((category: any) => category.sub_categories)
        .find((category: any) => category.name === 'Pliers');
    expect(pliers).toBeDefined();

    // first page
    const firstResponse = await request.get(`${API}/products`, {
        params: { by_category: pliers.id, page: 1 },
    });
    expect(firstResponse.status()).toBe(200);
    const firstBody = await firstResponse.json();
    expect(firstBody.total).toBeGreaterThan(0);

    // check every product on every page
    for (let pageNumber = 1; pageNumber <= firstBody.last_page; pageNumber++) {
        const response = await request.get(`${API}/products`, {
            params: { by_category: pliers.id, page: pageNumber },
        });
        expect(response.status()).toBe(200);
        const body = await response.json();
        for (const product of body.data) {
            expect(product.category.id, `${product.name} is in the wrong category`).toBe(pliers.id);
        }
    }
});