## 1. Scope

I will test how shoppers find products on the live Toolshop site and its API:

- Search for a product by name
- Filter results by category
- Filter results by price range
- Sort results by name and by price
- Search and a category filter working together
- The "X products found" message matching the results

## 2. Exclusions

- **Live site vs release 2.4:** I asked the product owner, but they haven't answered yet, so my recommendation rests on the live site matching the release.
- **Speed:** The product owner says about 2 seconds, but my timings depend on my network. I'll note the times I see and won't pass or fail on them
- **Same price or same name order:** The product owner hasn't decided this. It's low impact, so I won't test it.
- **Search "X" clearing filters:** I already saw this while exploring, so I'll report it as a defect instead of writing a test

## 3. Assumptions

| ID | Assumption | Source
|---|---|---|
| A1 | Search starts after 3 letters. The page should tell the shopper why 1 or 2 letters do nothing | My assumption (not answered)
| A2 | Search only looks at the product name | My assumption (they said "anywhere in the name", not "only the name")
| A3 | Capital letters don't matter, and part of a word still matches | Product owner's answers
| A4 | Search, category, price and sort all work together, and every result matches all of them | Product owner's answers
| A5 | Sort covers every page, not only the page I'm on | Product owner's answers
| A6 | The "X products found" count matches the number of products returned | My assumption (not answered)
| A7 | The live site matches release 2.4 |  My assumption (not answered)
| A8 | A search with no match shows a message saying no products were found |  Product owner's answers
| A9 | A product priced exactly at the min or max of the range is included |  Product owner's answers
| A10 | A price range with no products in it returns an empty list, not an error | Product owner's answers ("no results")

#### What changed after the product owner's answers
 A1, A2, A6 and A7 stay as assumptions because they weren't answered

## 4. Risks

Ranked by likelihood × impact (Low = 1, Medium = 2, High = 3). On a tie, higher impact goes first.

| # | Risk | Likelihood | Impact | Why | Tested? |
|---|---|---|---|---|---|
| 1 | Filters show products outside the category or price range I picked | Medium | High | Shopper sees the wrong products and loses trust | Yes |
| 2 | Search and filters together give wrong results | Medium | High | `/products/search` has no filter parameters | No |
| 3 | Search misses products that should match | Medium | High | Shopper can't find the product, so we lose the sale | Yes |
| 4 | The live site I tested isn't the same as release 2.4 | Medium | High | My whole recommendation rests on it | No |
| 5 | The search "X" also clears my filters | High | Medium | Shoppers lose their filters without expecting it | No |
| 6 | The "X products found" count doesn't match what's shown | Medium | Medium | Makes the results look wrong | Yes |
| 7 | Sort order is wrong, or only sorts the page I'm on | Low | High | Cheapest product could be on page 3 | Yes |
| 8 | Typing 1 or 2 letters does nothing and doesn't tell me why | High | Low | Shopper may think search is broken | No |
| 9 | Results take longer than about 2 seconds | Low | Medium | Shoppers give up if they wait too long | No |
| 10 | Products with the same price or name come in a random order | Medium | Low | Order changes between visits | No |

#### What changed after the product owner's answers
Risk 9 now says "about 2 seconds" instead of "slow", because the product owner said what quick means

## 5. Scenarios

| ID | Risk | Scenario | Type | Steps | Expected result | Source | UI/API | Automate? |
|---|---|---|---|---|---|---|---|---|
| S01 | 1 | Filter by category | Positive | Get a subcategory id from `GET /categories/tree`, then `GET /products?by_category=<id>` | At least one product, and every product's `category.id` is that id | Brief: narrow results by category; API docs: `by_category` | API | Yes |
| S02 | 1 | Filter by price range | Positive | `GET /products?between=price,<P-10>,<P+10>`, every page |  Every price is inside that range | Brief: narrow results by price range; API docs: `between` | API | Yes |
| S03 | 1 | Product priced exactly on the edge | Boundary | Take a real product's price P from the API, then call `between=price,P,<P+10>` and `between=price,<P-10>,P` | That product is in both results | Product owner's answers | API | Skipped |
| S04 | 1 | Price range with no products | Negative | Find the highest price with `sort=price,desc`, then call `between` with a range above it | `total` is 0, `data` is empty, no error | Product owner's answers | API | Skipped |
| S05 | 2 | Search plus category filter | Positive | Search "hammer" in the UI, then tick the subcategory of one of the results | Every result has "hammer" in its name and is in that subcategory | Brief: results are accurate; Product owner's answers | UI | Skipped |
| S06 | 3 | Search finds products by name | Positive | `GET /products/search?q=pliers` | At least one result, and every name contains "pliers" | Brief: search by name; API docs: search is on the name column | API | Skipped |
| S07 | 3 | Search ignores capitals and matches part of a word | Positive | `GET /products/search?q=PLIER` and `?q=pliers` | Both return the same products | Brief: search by name; Product owner's answers | API | Skipped |
| S08 | 3 | Search doesn't miss any product | Positive | Get every page of `GET /products`, find names containing "hammer", then `GET /products/search?q=hammer` | Both lists have the same products | Brief: results are accurate | API | Yes |
| S09 | 3 | Search with no match | Negative | Search "zzzz" in the UI | A message says no products were found, and no products are shown | Product owner's answers | UI | Skipped |
| S10 | 6 | UI count matches the API | Positive | Search "hammer" in the UI, then call the API with the same term | Same product names, and the count in the message equals the API `total` | Brief: results are easy to understand; A6 | UI | Yes |
| S11 | 7 | Sort by name | Positive, boundary | `GET /products?sort=name,asc` and `name,desc`, every page | Names are in order across all pages, including where one page ends and the next starts | Brief: sort by name; API docs: `sort`; Product owner's answers | API | Skipped |
| S12 | 7 | Sort by price | Positive, boundary | `GET /products?sort=price,asc` and `price,desc`, every page | Prices are in order across all pages, including where one page ends and the next starts | Brief: sort by price; API docs: `sort`; Product owner's answers | API | Yes |
| S13 | 8 | Search with exactly 3 letters | Boundary | Type "ham" in the search box | Search runs, and every result contains "ham" | A1 | UI | Skipped |
#### What changed after the product owner's answers
S03, S04, S05, S07, S09, S11 and S12 now use the product owner's answers as their source

## 6. Test data and environment

- **UI:** https://practicesoftwaretesting.com
- **API:** https://api.practicesoftwaretesting.com
- **Tools:** Playwright with TypeScript, in Chromium.
- **Search terms:** "hammer"
- **Categories:** I look up subcategory ids from `GET /categories/tree` when the tests run. I never hard-code an id.
- **Price range:** built from a real product's price, P-10 to P+10
- **Counts:** I never hard-code a product count, because the catalogue changes. I compare the UI with the API at the same moment.

## 7. Release criteria

- **Ship:** all automated scenarios pass, no High-impact defect is open, and the product owner confirms the live site matches release 2.4

- **Ship with known risks:** only Medium or Low impact defects are open (for example no hint for 1–2 letters). I list each one in my recommendation
- **Hold:** any High-impact defect is open: search or a filter shows wrong products, search misses products, or sort is wrong across pages
- **Conditional:** if the product owner can't confirm the live site matches release 2.4, my recommendation only holds if it does