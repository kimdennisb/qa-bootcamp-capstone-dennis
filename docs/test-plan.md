## 1. Scope

I will test how shoppers find products on the live Toolshop site and its API:

- Search for a product by name
- Filter results by category
- Filter results by price range
- Sort results by name and by price
- Search and a category filter working together
- The "X products found" message matching the results

## 2. Exclusions

- **Live site vs release 2.4:** I don't have the release candidate, so I can't test it. I've asked the product owner, and my recommendation rests on the live site matching the release.
- **Speed:** my timings depend on my network. I'll note response times I see, but I won't pass or fail on them until the product owner says what "quick" means
- **Same price or same name order:** low impact, and I don't know yet what order is expected.
- **Search "X" clearing filters:** I already saw this while exploring, so I'll report it as a defect instead of writing a test

## 3. Assumptions

| ID | Assumption |
|---|---|
| A1 | Search starts after 3 letters. The page should tell the shopper why 1 or 2 letters do nothing 
| A2 | Search only looks at the product name 
| A3 | Capital letters don't matter, and part of a word still matches |
| A4 | Search, category, price and sort all work together, and every result matches all of them |
| A5 | Sort covers every page, not only the page I'm on |
| A6 | The "X products found" count matches the number of products returned |
| A7 | The live site matches release 2.4 |
| A8 | A search with no match shows a message saying no products were found |
| A9 | A product priced exactly at the min or max of the range is included |
| A10 | A price range with no products in it returns an empty list, not an error |

## 4. Risks

Ranked by likelihood × impact (Low = 1, Medium = 2, High = 3). On a tie, higher impact goes first.

| # | Risk | Likelihood | Impact | Why | Tested? |
|---|---|---|---|---|---|
| 1 | Filters show products outside the category or price range I picked | Medium | High | Shopper sees the wrong products and loses trust | Yes |
| 2 | Search and filters together give wrong results | Medium | High | `/products/search` has no filter parameters | Yes |
| 3 | Search misses products that should match | Medium | High | Shopper can't find the product, so we lose the sale | Yes |
| 4 | The live site I tested isn't the same as release 2.4 | Medium | High | My whole recommendation rests on it | No |
| 5 | The search "X" also clears my filters | High | Medium | Shoppers lose their filters without expecting it | No, reported as a defect |
| 6 | The "X products found" count doesn't match what's shown | Medium | Medium | Makes the results look wrong | Yes |
| 7 | Sort order is wrong, or only sorts the page I'm on | Low | High | Cheapest product could be on page 3 | Yes |
| 8 | Typing 1 or 2 letters does nothing and doesn't tell me why | High | Low | Shopper may think search is broken | Yes, manual |
| 9 | Results are slow | Low | Medium | Shoppers give up if they wait too long | No |
| 10 | Products with the same price or name come in a random order | Medium | Low | Order changes between visits | No |

## 5. Scenarios

| ID | Risk | Scenario | Type | Steps | Expected result | Source | UI/API | Automate? |
|---|---|---|---|---|---|---|---|---|
| S01 | 1 | Filter by category | Positive | Get a subcategory id from `GET /categories/tree`, then `GET /products?by_category=<id>` | At least one product, and every product's `category.id` is that id | Brief: narrow results by category; API docs: `by_category` | API | Yes |
| S02 | 1 | Filter by price range | Positive | `GET /products?between=price,10,30`, every page | Every price is between 10 and 30 | Brief: narrow results by price range; API docs: `between` | API | Yes |
| S03 | 1 | Product priced exactly on the edge | Boundary | Take a real product's price P from the API, then call `between=price,P,<P+10>` and `between=price,<P-10>,P` | That product is in both results | A9 | API | Yes |
| S04 | 1 | Price range with no products | Negative | Find the highest price with `sort=price,desc`, then call `between` with a range above it | `total` is 0, `data` is empty, no error | A10 | API | Yes |
| S05 | 2 | Search plus category filter | Positive | Search "hammer" in the UI, then tick the subcategory of one of the results | Every result has "hammer" in its name and is in that subcategory | Brief: results are accurate; A4 | UI | Yes |
| S06 | 3 | Search finds products by name | Positive | `GET /products/search?q=pliers` | At least one result, and every name contains "pliers" | Brief: search by name; API docs: search is on the name column | API | Yes |
| S07 | 3 | Search ignores capitals and matches part of a word | Positive | `GET /products/search?q=PLIER` and `?q=pliers` | Both return the same products | Brief: search by name; A3 | API | Yes |
| S08 | 3 | Search doesn't miss any product | Positive | Get every page of `GET /products`, find names containing "hammer", then `GET /products/search?q=hammer` | Both lists have the same products | Brief: results are accurate | API | Yes |
| S09 | 3 | Search with no match | Negative | Search "zzzz" in the UI | A message says no products were found, and no products are shown | A8 | UI | Yes |
| S10 | 6 | UI count matches the API | Positive | Search "hammer" in the UI, then call the API with the same term | Same product names, and the count in the message equals the API `total` | Brief: results are easy to understand; A6 | UI | Yes |
| S11 | 7 | Sort by name | Positive, boundary | `GET /products?sort=name,asc` and `name,desc`, every page | Names are in order across all pages, including where one page ends and the next starts | Brief: sort by name; API docs: `sort`; A5 | API | Yes |
| S12 | 7 | Sort by price | Positive, boundary | `GET /products?sort=price,asc` and `price,desc`, every page | Prices are in order across all pages, including where one page ends and the next starts | Brief: sort by price; API docs: `sort`; A5 | API | Yes |
| S13 | 8 | Search with exactly 3 letters | Boundary | Type "ham" in the search box | Search runs, and every result contains "ham" | A1 | UI | Yes |
| S14 | 8 | Search with 2 letters | Boundary, negative | Type "ha" in the search box | A message explains that 3 letters are needed | A1 | UI | No, manual

## 6. Test data and environment

- **UI:** https://practicesoftwaretesting.com
- **API:** https://api.practicesoftwaretesting.com
- **Tools:** Playwright with TypeScript, in Chromium.
- **Search terms:** "pliers", "hammer", "PLIER", "zzzz".
- **Categories:** I look up subcategory ids from `GET /categories/tree` when the tests run. I never hard-code an id.
- **Price range:** 10 to 30.
- **Counts:** I never hard-code a product count, because the catalogue changes. I compare the UI with the API at the same moment.

## 7. Release criteria

- **Ship:** all automated scenarios pass, no High-impact defect is open, and the product owner confirms the live site matches release 2.4

- **Ship with known risks:** only Medium or Low impact defects are open (for example no hint for 1–2 letters). I list each one in my recommendation
- **Hold:** any High-impact defect is open: search or a filter shows wrong products, search misses products, or sort is wrong across pages
- **Conditional:** if the product owner can't confirm the live site matches release 2.4, my recommendation only holds if it does