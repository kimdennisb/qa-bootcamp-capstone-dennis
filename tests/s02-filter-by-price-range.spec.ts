import test, { expect } from "@playwright/test"

const API = "https://api.practicesoftwaretesting.com"

test("S02 Should filter products by price range", async ({ request }) => {
    const productsResponse = await request.get(`${API}/products`);

    expect(productsResponse.ok()).toBeTruthy();

    const productsBbody = await productsResponse.json();
    expect(productsBbody.data.length).toBeGreaterThan(0);

    //get the first price,min and max
    const price = Number(productsBbody.data[0].price);
    const min = Math.max(0, Math.floor(price - 10));
    const max = Math.ceil(price + 10);

    const response = await request.get(`${API}/products?between=price,${min},${max}`);
    expect(response.ok()).toBeTruthy();

    const body = await response.json();
    expect(body.total, `no products between ${min} and ${max}`).toBeGreaterThan(0);


    let products: any[] = [];
    let pages = body.last_page

    for (let page = 1; page <= pages; page++) {
        const resp = await request.get(`${API}/products?between=price,${min},${max}&page=${page}`);
        expect(resp.ok()).toBeTruthy();
        const respBody = await resp.json();
        products.push(...respBody.data);

    }


    // every price is between min and max, both ends included
    products.forEach((p) => {
        expect(Number(p.price), `${p.name} costs ${p.price}`).toBeGreaterThanOrEqual(min);
        expect(Number(p.price), `${p.name} costs ${p.price}`).toBeLessThanOrEqual(max);
    })
})