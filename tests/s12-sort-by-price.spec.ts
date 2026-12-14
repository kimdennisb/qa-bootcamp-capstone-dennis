import test, { expect } from "@playwright/test"

const API = "https://api.practicesoftwaretesting.com"
const directions = ["asc", "desc"]

for (const direction of directions) {
    test(`S12 sort by price ${direction} keeps the order across all pages`, async ({ request }) => {
        const response = await request.get(`${API}/products?sort=price,${direction}`);
        expect(response.ok()).toBeTruthy();

        const body = await response.json();
        expect(body.total).toBeGreaterThan(0);

        // get every page, in order
        let products: any[] = [];
        const pages = body.last_page;

        for (let page = 1; page <= pages; page++) {
            const resp = await request.get(`${API}/products?sort=price,${direction}&page=${page}`);
            expect(resp.ok()).toBeTruthy();
            const respBody = await resp.json();
            products.push(...respBody.data);
        }

        // no product lost
        expect(products.length).toBe(body.total);

        // check each price against the one before it, also where one page ends and the next starts
        for (let i = 1; i < products.length; i++) {
            const before = Number(products[i - 1].price);
            const now = Number(products[i].price);
            const message = `${products[i - 1].name} (${before}) then ${products[i].name} (${now})`;

            if (direction === "asc") {
                expect(now, message).toBeGreaterThanOrEqual(before);
            } else {
                expect(now, message).toBeLessThanOrEqual(before);
            }
        }
    })
}