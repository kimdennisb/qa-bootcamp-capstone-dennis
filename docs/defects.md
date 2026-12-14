# Defects

## D01: Search misses products when the term is in the middle of a word
- **Where:** `GET /products/search` (API)
- **Environment:** Playwright request against https://api.practicesoftwaretesting.com
- **Date found:** 11 Dec 2026
- **Steps to repeat:**
  1. Call `GET /products` and go through every page. 7 product names contain "hammer", including "Sledgehammer"
  2. Call `GET /products/search?q=hammer`
- **Expected:** all 7 products come back, including "Sledgehammer", (source: product owner's answers, search matches anywhere in the name and capitals don't matter)
- **Actual:** only 6 come back and "Sledgehammer" is missing.
- **Evidence:** S08 test result, expected 7 names and got 6, with "Sledgehammer" missing (`tests/s08-search-doesnt-miss-products.spec.ts`, marked `test.fail()` for this defect)
- **Severity:** High. Shoppers can't find products that should match, so we lose sales. It breaks risk 3, and my release criteria say hold while it's open

## D02: The search "X" also clears my filters
- **Where:** search box on the product list (UI)
- **Environment:** https://practicesoftwaretesting.com in Chrome
- **Date found:** 9 Dec 2026, while exploring
- **Steps to repeat:**
  1. Tick the Hammer category
  2. Search "Hammer"
  3. Click the "X" in the search box
- **Expected:** only the search is cleared and the Hammer category stays ticked (source: my own expectation from exploring, the product owner hasn't confirmed it)
- **Actual:** the search and the category are both cleared, and the full product list shows
- **Evidence:** screenshots before and after clicking "X" (`docs/image-1.png`, `docs/image-2.png`)
- **Severity:** Medium. Shoppers lose their filters without expecting it and have to set them again, but they can still find products. It's risk 5. It doesn't change my Hold, which is because of D01