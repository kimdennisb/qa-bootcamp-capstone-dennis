import { test, expect } from "@playwright/test"

const API = "https://api.practicesoftwaretesting.com"
const TERM = "hammer"

test("S08 search doesn't miss any product", async ({ request }) => {
    test.fail(true, "Known defect D01: search misses Sledgehammer, only matches the start of a word");
    // get the whole catalogue, every page
    const firstResponse = await request.get(`${API}/products?page=1`);
    expect(firstResponse.ok()).toBeTruthy();
    const firstBody = await firstResponse.json();

    let catalogue: any[] = [];
    for (let page = 1; page <= firstBody.last_page; page++) {
        const resp = await request.get(`${API}/products?page=${page}`);
        expect(resp.ok()).toBeTruthy();
        const respBody = await resp.json();
        catalogue.push(...respBody.data);
    }

    // names in the catalogue that contain the term, ignoring capitals
    const expectedNames = catalogue
        .filter((p) => p.name.toLowerCase().includes(TERM))
        .map((p) => p.name)
        .sort();
    expect(expectedNames.length, `no product in the catalogue contains "${TERM}"`).toBeGreaterThan(0);

    // get every page of the search results
    const searchResponse = await request.get(`${API}/products/search?q=${TERM}&page=1`);
    expect(searchResponse.ok()).toBeTruthy();
    const searchBody = await searchResponse.json();

    let results: any[] = [];
    for (let page = 1; page <= searchBody.last_page; page++) {
        const resp = await request.get(`${API}/products/search?q=${TERM}&page=${page}`);
        expect(resp.ok()).toBeTruthy();
        const respBody = await resp.json();
        results.push(...respBody.data);
    }
    const foundNames = results.map((p) => p.name).sort();

    // search should find exactly the same products as the catalogue
    expect(foundNames).toEqual(expectedNames);
})