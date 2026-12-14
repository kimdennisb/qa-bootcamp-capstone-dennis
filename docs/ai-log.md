# AI log

## Why I used AI
I used ChatGPT to draft S02 and, after the Day 20 feedback, to review my other tests. I pasted each test file with a short question about what could make it pass when the feature is broken, or make it flaky. I didn't change anything until I understood why, and I ran the suite after every change.

## S02 Filter by price range

**Tool:** ChatGPT

**My prompt:**
I gave it the S02 row from my test plan: the steps, the expected result and the sources (brief, API docs, product owner's answers), plus the API URL. I asked it to write the test in TypeScript.

**Why I asked that way:**
- I pasted the scenario exactly as it is in my plan so the AI would write the test I planned, not make up its own checks.
- I put the sources in so the expected result (both ends included) came from the product owner, not from the AI guessing
- I described how to build the range from a real product's price because my feedback from the break out room recommended me not to hard-code values. A fixed range like 10 to 30 breaks when the catalogue changes

**What I accepted:**
- Building the range from the first product's price, with `Math.max(0, ...)` so min never goes below 0.
- Going through every page, not only page 1
- Checking both ends with `toBeGreaterThanOrEqual` and `toBeLessThanOrEqual`, so a price exactly on min or max passes.
- Its suggestion to add a message to the expects. Mine shows the product name and price, so a failure tells me which product broke.

**What I changed or rejected:**
- I removed the `Product` and `ProductsResponse` interfaces. My other tests don't use them, and I wanted to keep it simple.
- I replaced the `do...while` loop with a plain `for` loop from page 1 to `last_page`. I read `last_page` from the first response, so I don't need the loop to find it.
- I check `body.total` is more than 0 right after the first filtered call, with a message showing the range. That way an empty result fails early with a clear reason.

**What it missed:** its test only checked that no price was outside the range. It never checked that a product priced exactly on min or max comes back. The trainer caught this.

## S02 boundary test

**My prompt:** "My trainer said my price filter test needs boundary data: take a real price P and test `P,P+10` and `P-10,P`. I added a second test for that. Can you review it? Does it really prove both ends of the range are included?"

**Useful:** it confirmed the two `toContain(product.id)` checks fail if the API leaves out either end. It also pointed out that when P is less than 10, my lower range is really 0 to P, not P-10 to P. That's fine for testing P as the max, but I noted it.

**What I didn't take:** checking the catalogue isn't empty, keeping the price as the raw string, and not fetching page 1 twice. They're good ideas, but they don't change what the test proves, and I kept it the same shape as my other tests.

**Limit I accepted:** it proves both ends are included for one product, not for every price.

## S01 Filter by category

**My prompt:** "Can you review it? Could it pass when the filter is actually broken, and is there anything I hard-coded that could break when the catalogue changes?"

**Useful:** it confirmed I hadn't hard-coded a category id or name, which was the point of my change after the breakout room feedback. It also showed my test only checks that what comes back is in the right category, not that everything in that category comes back. If the filter returned 1 of 10 products, S01 would still pass.

**What I decided:** I kept S01 as it is. It covers risk 1, "Filters show products outside the category or price range I picked", and it checks exactly that: every product on every page has the category id I picked

**What I didn't take:** TypeScript types for every response, and reusing page 1 instead of fetching it twice. They don't change what the test proves, and I kept S01 the same shape as my other tests.

## S08 Search doesn't miss any product

**My prompt:** "It fails because search returns 6 of 7 and misses "Sledgehammer". `q=ledgehammer` returns 0. Is this a product defect or a problem with my test? I marked it `test.fail()`. Is that better than `test.fixme()` here?"

**Useful:** it agreed `test.fail()` is right for a known defect, because the test keeps running and goes red when D01 is fixed

**What it missed:** it said it's only a defect "if substring matching is required", because it didn't know the product owner had already said search matches anywhere in the name. That answer is my source in D01, so I didn't need to change anything.

## S10 UI count matches the API

**My prompt:** "Can you review it? What could make it flaky, and is my page object done the right way?"

**Useful:** `toContainText(`${body.total}`)` was too loose. If the API total was 6 and the page said "16 products found", it would still pass, because "16" contains "6". It also said seeing the first product doesn't prove the first page load has finished, and that `last_page` being 1 depends on the data.

**What it got wrong:** its fix was `^${body.total}\s+products? found$`. The real message is "6 products found for 'hammer'", so the `$` at the end would make the test fail every time. I kept my `toContainText`

**What I kept:** my wait for the first product, because it fixed the "results replaced by the full list" problem I saw in Week 2. The `last_page` check stays, because if it fails it tells me the test data has grown, not that search is broken.

## S12 Sort by price

**My prompt:** "Can you review it? Does it really catch a wrong order where one page ends and the next starts?"

**Useful:** it confirmed it does. All the pages go into one list, so the last price on page 1 gets compared with the first price on page 2. It also said a duplicate product could hide a missing one, because the count would still match `total`. A check for duplicate ids would catch that.

**What I didn't take:** its full rewrite with types and the page 1 change. The check I'd add next is the duplicate ids one.

## One thing AI got wrong
S10: its stricter count check would have failed every run, because it guessed the message ends at "found". The real message is "6 products found for 'hammer'". I only caught it because I compared its regex with the message I wrote down while exploring.

## One useful point
S08: putting `test.fail()` at the top of a test makes any failure look expected, not just the defect it's there for. I didn't know that, and it changes how I'll use `test.fail()` from now on