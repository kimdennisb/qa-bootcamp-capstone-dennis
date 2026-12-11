# AI log

## S02 Filter by price range

**Tool:** Chatgpt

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