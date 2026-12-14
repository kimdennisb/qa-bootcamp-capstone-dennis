# Toolshop search, filter and sort tests (capstone)

Playwright tests for how shoppers find products on Toolshop: search, filter by category and price and sort. The test plan is in `docs/test-plan.md` and the defects are in `docs/defects.md`

## Setup

You need [Node.js](https://nodejs.org/) (LTS) and [Git](https://git-scm.com/). Clone the repo and open the folder:

```bash
git clone https://github.com/kimdennisb/qa-bootcamp-capstone-dennis.git
cd qa-bootcamp-capstone-dennis
```

Then run these three commands:

```bash
npm ci
npx playwright install chromium
npx playwright test
```

A run shows every test as passed. S08 is marked `test.fail()` for D01, so Playwright counts it as passed while the defect is still there. If D01 gets fixed, S08 will start failing, and that's a sign to remove `test.fail()`

S12 runs twice (asc and desc) and S02 runs twice (range and boundaries).

## What the suite covers

| Test | What it checks | UI/API |
|---|---|---|
| Smoke | The home page loads | UI |
| S01 | Filter by category only returns products from that category, on every page | API |
| S02 | Filter by price range only returns prices inside the range on every page, and a real product priced exactly on min or on max is included | API |
| S08 | Search for "hammer" returns every product whose name contains "hammer" | API |
| S10 | The UI search shows the same products as the API, and the "X products found" count matches the API total | UI |
| S12 | Sort by price (low to high and high to low) is in order across all pages, including where one page ends and the next starts | API |

## What it doesn't cover

- **Search plus a filter together (S05).** Not tested. This is a High-impact risk, so it's the biggest gap.
- **A range with no products (S04).**
- **Search by name, capitals and part of a word, no-match message, 3-letter search (S06, S07, S09, S13).**
- **Sort by name (S11).**
- **Search "X" clearing the filters.** Not tested, logged as D02.
- **Speed, and the order of products with the same price or name.**
- **Whether the live site is release 2.4.** The product owner didn't confirm this, so everything here is tested against the live site.

## Known defects (expected failures)

| ID | Defect | Severity | Test |
|---|---|---|---|
| D01 | Search misses products when the term is in the middle of a word. `q=hammer` returns 6 of 7 and misses "Sledgehammer" | High | S08, marked `test.fail()` |
| D02 | The search "X" also clears the filters | Medium | None, found while exploring |