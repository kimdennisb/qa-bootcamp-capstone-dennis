# Toolshop search, filter and sort tests (capstone)

Playwright tests for how shoppers find products on Toolshop: search, filter by category and price and sort. The test plan is in `docs/test-plan.md` and the defects are in `docs/defects.md`

## Prerequisites

Install these before you start:

- [Node.js](https://nodejs.org/) (the current LTS version)
- [Git](https://git-scm.com/)
- [VS Code](https://code.visualstudio.com/)

## Setup

Run these steps in order from a terminal.

1. Clone the repo and open the folder:

   ```bash
   git clone <repo-url>
   cd qa-bootcamp-capstone-dennis
   ```

2. Install the dependencies:

   ```bash
   npm install
   ```

3. Install the Chromium browser for Playwright:

   ```bash
   npx playwright install chromium
   ```

4. Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   `.env` already contains the Toolshop website URL (`TOOLSHOP_URL`) and the Toolshop API URL (`TOOLSHOP_API_URL`)

5. How to run:

   ```bash
   npx playwright test
   ```

A run shows every test as passed. S08 is marked `test.fail()` for D01, so Playwright counts it as passed while the defect is still there. If D01 gets fixed, S08 will start failing, and that's a sign to remove `test.fail()`

## What the suite covers

| Test | What it checks | UI/API |
|---|---|---|
| Smoke | The home page loads | UI |
| S01 | Filter by category only returns products from that category, on every page | API |
| S02 | Filter by price range only returns prices inside the range (min and max included), on every page | API |
| S08 | Search for "hammer" returns every product whose name contains "hammer" | API |
| S10 | The UI search shows the same products as the API, and the "X products found" count matches the API total | UI |
| S12 | Sort by price (low to high and high to low) is in order across all pages, including where one page ends and the next starts | API |

## What it doesn't cover

- **Search plus a filter together (S05).** Not tested. This is a High-impact risk, so it's the biggest gap.
- **Prices exactly on the edge of a range, and a range with no products (S03, S04).**
- **Search by name, capitals and part of a word, no-match message, 3-letter search (S06, S07, S09, S13).**
- **Sort by name (S11).**
- **Search "X" clearing the filters.**
- **Speed, and the order of products with the same price or name.**
- **Whether the live site is release 2.4.** The product owner didn't confirm this, so everything here is tested against the live site.

## Known defects (expected failures)

| ID | Defect | Severity | Test |
|---|---|---|---|
| D01 | Search misses products when the term is in the middle of a word. `q=hammer` returns 6 of 7 and misses "Sledgehammer" | High | S08, marked `test.fail()` |
