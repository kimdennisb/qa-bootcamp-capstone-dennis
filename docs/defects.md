# Defects

## D01: Search misses products when the term is in the middle of a word

- **Severity:** High. It breaks risk 3 (search misses products that should match)
- **Found by:** S08 (automated)
- **Environment:** API https://api.practicesoftwaretesting.com

**Steps**
1. Call `GET /products` and go through every page. 7 product names contain "hammer", including "Sledgehammer"
2. Call `GET /products/search?q=hammer`

**Expected**
- All 7 products come back, including "Sledgehammer". The product owner says search matches anywhere in the name, and capitals don't matter

**Actual**
- Only 6 come back. "Sledgehammer" is missing

**Evidence**
- S08 failure output: expected 7 names, got 6, "Sledgehammer" missing

**Impact on release**
- A High-impact defect is open, so my release criteria say hold
- S08 is marked `test.fail()` with a reference to D01, so CI stays green until search is fixed