import { test, expect } from '@playwright/test';

const API = 'https://api.practicesoftwaretesting.com';

test('S01 filter by category returns only products from that category', async ({ request }) => {
    // get the Pliers subcategory id from the tree, I don't hardcode it
    const treeResponse = await request.get(`${API}/categories/tree`);
    expect(treeResponse.status()).toBe(200);
    const tree = await treeResponse.json();
    const subcategories = tree
        .flatMap((category: any) => category.sub_categories)
    // .find((category: any) => category.name === 'Pliers');

    // pick the first subcategory that has products
    let chosen: any;
    let firstBody: any;
    for (const subcategory of subcategories) {
        const response = await request.get(`${API}/products`, {
            params: { by_category: subcategory.id, page: 1 },
        });
        expect(response.status()).toBe(200);
        const body = await response.json();
        if (body.total > 0) {
            chosen = subcategory;
            firstBody = body;
            break;
        }
    }

    expect(chosen, 'no subcategory has any products').toBeDefined();


    // check every product on every page
    for (let pageNumber = 1; pageNumber <= firstBody.last_page; pageNumber++) {
        const response = await request.get(`${API}/products`, {
            params: { by_category: chosen.id, page: pageNumber },
        });
        expect(response.status()).toBe(200);
        const body = await response.json();
        for (const product of body.data) {
            expect(product.category.id, `${product.name} is in the wrong category`).toBe(chosen.id);
        }
    }
});