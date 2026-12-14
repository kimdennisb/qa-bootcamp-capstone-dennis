**Recommendation: Hold.** Search misses products that should match ([D01](defects.md), High), and my release criteria say hold while a High-impact defect is open

## What I tested
I automated 5 scenarios against the live site and API, riskiest first:
- S01 filter by category: passed ([test](../tests/s01-filter-by-category.spec.ts))
- S02 filter by price range, including a product priced exactly on min and on max: passed ([test](../tests/s02-filter-by-price-range.spec.ts))
- S10 UI search results and "X products found" count match the API: passed ([test](../tests/s10-ui-count-matches-api.spec.ts))
- S12 sort by price, low to high and high to low, across all pages: passed ([test](../tests/s12-sort-by-price.spec.ts))
- S08 search doesn't miss products: **failed**. `q=hammer` returns 6 of 7 products and misses "Sledgehammer" ([test](../tests/s08-search-doesnt-miss-products.spec.ts)). It's marked `test.fail()` for D01, so CI shows it as passed

## What I found
[D01](defects.md): search only matches the start of a word, so a term in the middle of a name is missed. `q=hammer` misses "Sledgehammer". The product owner said search should match anywhere in the name

[D02](defects.md): the search X also clears the filters. Medium, so it doesn't change the Hold on its own

![S08 run without test.fail: search for hammer misses Sledgehammer](image.png)

## What I didn't test
- Search plus a filter together (S05). High impact
- An empty range (S04)
- Sort by name, no-match message, capitals, 3-letter search (S11, S09, S07, S13)
- Speed, and order of products with the same price

## Biggest risk that remains
Search plus a filter is untested ([risk 2](test-plan.md#4-risks))

## Release criteria
- Ship: not met. S08 fails, D01 (High) is open, and the product owner hasn't confirmed the live site is release 2.4
- Ship with known risks: not met, because D01 is High
- Hold: met, because D01 is open
- Conditional: the live site isn't confirmed as release 2.4, so this only holds if it is

## What would change my mind
- **Ship with known risks:** D01 is fixed and S08 passes, or the product owner agrees that mid-word search can wait
- **Ship:** D01 is fixed, S05 is tested and passes, and the product owner confirms the live site is release 2.4