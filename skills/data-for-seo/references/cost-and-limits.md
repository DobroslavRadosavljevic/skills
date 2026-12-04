# Cost, limits, and large responses

## Cost

DataForSEO charges per call from the user's prepaid balance. Prices change; check `https://dataforseo.com/pricing` or the endpoint's docs page when the amount matters. Rough guide from real runs:

- Labs overview, backlinks summary, one live SERP page: about $0.002–$0.02 each.
- `ranked_keywords` with `limit: 1000`: a base fee plus a small fee per returned row; a 600-row list cost a few cents.
- LLM Responses and LLM Scraper calls cost more per call than Labs.
- `GET /v3/appendix/user_data` and `docs_*` tools are free.

Rules:

- Start with small `limit` values; raise them only when the user wants full lists.
- Tell the user before a run of more than about 20 calls or one that can cost more than about $1.
- After the task, state the approximate spend. For an exact figure, read `money.balance` from `user_data` before and after (needs `noAiMode: true`; save to a file).

## Request limits

- **`/live` endpoints take one task per call.** Extra tasks in the `data` array are ignored, and the server warns. Send one call per target and run them in parallel.
- The account's rate limits are in `user_data` (`rates.limits`).
- `task_post` / `task_get` (Standard method) are cheaper for big batches but asynchronous. Use them only for large jobs the user approved.

## Response formats

- Default: the server adds `.ai` to the path and returns a trimmed, AI-friendly subset. Use this for normal work.
- `noAiMode: true`: full response. Very large (an account `user_data` call was about 440 KB). Use it only when the trimmed form is missing a field you need, and save it to a file.

## Large responses

`ranked_keywords` with `limit: 1000` can return 2 MB or more. Many agent harnesses save oversized tool results to a file and return its path. In that case, or when you save the response yourself:

1. Do not read the file into context.
2. Run the summary script on it:

   ```bash
   bun scripts/ranked-keywords.mjs <saved-response> <out.csv> --brand "<brand regex>"
   ```

   It strips any text before the JSON, writes a CSV (keyword, volume, kd, cpc, position, etv, host, page, intent, change), and prints totals, the split by host, brand share, the top 10, positions 11–30, and top pages.
3. For other endpoints, write a short script that reads only the fields you need (see the `jq` example below).

```bash
# First 20 backlinks: domain, spam score, dofollow, anchor
sed -n '/{/,$p' <saved-response> | jq -r '.items[:20][] | [.domain_from, .backlink_spam_score, .dofollow, .anchor] | @tsv'
```

Without a harness that saves large results, keep `limit` low enough that the response fits (about 25 rows for `ranked_keywords`).
