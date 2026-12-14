import test, { expect, APIRequestContext } from "@playwright/test"

const API = "https://api.practicesoftwaretesting.com"

// get every page of a price range and return all the products
async function getAllInRange(request: APIRequestContext, min: number | string, max: number | string) {
    const first = await request.get(`${API}/products?between=price,${min},${max}`);
    expect(first.ok()).toBeTruthy();
    const firstBody = await first.json();

    let products: any[] = [];
    for (let page = 1; page <= firstBody.last_page; page++) {
        const resp = await request.get(`${API}/products?between=price,${min},${max}&page=${page}`);
        expect(resp.ok()).toBeTruthy();
        const respBody = await resp.json();
        products.push(...respBody.data);
    }
    return products;
}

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

test("S02 a product priced exactly on min or max is included", async ({ request }) => {
    const productsResponse = await request.get(`${API}/products`);
    expect(productsResponse.ok()).toBeTruthy();
    const productsBody = await productsResponse.json();

    // take a real product and its price P
    const product = productsBody.data[0];
    const price = Number(product.price);
    const below = Math.max(0, price - 10).toFixed(2);
    const above = (price + 10).toFixed(2);

    // P is exactly the min: P to P+10
    const fromP = await getAllInRange(request, price, above);
    const fromPIds = fromP.map((p) => p.id);
    expect(fromPIds, `${product.name} (${price}) is missing from ${price} to ${above}`).toContain(product.id);

    // P is exactly the max: P-10 to P
    const toP = await getAllInRange(request, below, price);
    const toPIds = toP.map((p) => p.id);
    expect(toPIds, `${product.name} (${price}) is missing from ${below} to ${price}`).toContain(product.id);
})