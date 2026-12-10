# Defects

## Defect: Search misses products when the term is in the middle of a word
- **Where:** `GET /products/search` (API)
- **Environment:** Playwright request, https://api.practicesoftwaretesting.com
- **Steps to repeat:**
  1. Call `GET /products` and go through every page. 7 product names contain "hammer", including "Sledgehammer"
  2. Call `GET /products/search?q=hammer`
- **Expected:** all 7 products come back, including "Sledgehammer", (source: product owner's answers, search matches anywhere in the name and capitals don't matter)
- **Actual:** only 6 come back and "Sledgehammer" is missing.
- **Evidence:** S08 test result, expected 7 names and got 6, with "Sledgehammer" missing (`tests/s08-search-doesnt-miss-products.spec.ts`, marked `test.fail()` for this defect)
- **Severity:** High. Shoppers can't find products that should match, so we lose sales. It breaks risk 3, and my release criteria say hold while it's open