# Recipes

All calls use the `api_request` tool: `method: "POST"`, `path`, and `data` as an array with one task object. Default market: `"location_code": 2840, "language_code": "en"` (Google US). Look up other codes with `docs_search` on `dataforseo_labs/locations_and_languages`.

Paths below were checked against the DataForSEO docs index. For any other endpoint, call `docs_index` with a `section` (`SERP API`, `DataForSEO Labs API`, `Backlinks API`, `OnPage API`, `Keywords Data API`, `AI Optimization API`, `Domain Analytics API`, `Content Analysis API`, `Business Data API`, `Merchant API`, `App Data API`, `Appendix`), then `docs_search` with the page path.

## How does a site rank?

Run in parallel, one call per target:

| Step | Path | Task fields |
| --- | --- | --- |
| Position spread and estimated traffic | `/v3/dataforseo_labs/google/domain_rank_overview/live` | `target`, market |
| Keyword list | `/v3/dataforseo_labs/google/ranked_keywords/live` | `target`, market, `limit` (up to 1000), `order_by: ["ranked_serp_element.serp_item.etv,desc"]` |
| Links | `/v3/backlinks/summary/live` | `target`, `include_subdomains` (set `false` to exclude subdomains) |

Then:

- Summarize the keyword list with `scripts/ranked-keywords.mjs` (CSV + brand share + top 10 + positions 11–30 + top pages).
- If a target returns no keywords, check a live SERP for its brand name (next recipe) and say the database may lag.

Report: keyword count, top-3 and top-10 counts, estimated visits, brand share, best keywords, keywords at positions 11–30 ("close to page 1"), top pages, referring domains, nofollow share, spam score, first seen.

## Who ranks for a query (live SERP)?

`/v3/serp/google/organic/live/regular` with `keyword`, market, `depth` (10–100). Use `/live/advanced` when you need SERP features (AI Overview, People Also Ask, video, images). Find the target's `rank_group` in `items`.

## Keyword research

| Need | Path | Notes |
| --- | --- | --- |
| Metrics for known keywords | `/v3/dataforseo_labs/google/keyword_overview/live` | `keywords` array |
| Keywords that contain a seed | `/v3/dataforseo_labs/google/keyword_suggestions/live` | `keyword`, `limit` |
| Keywords in the same category as seeds | `/v3/dataforseo_labs/google/keyword_ideas/live` | `keywords` array |
| "Related searches" keywords | `/v3/dataforseo_labs/google/related_keywords/live` | `keyword`, `depth` |
| Keywords a site could target | `/v3/dataforseo_labs/google/keywords_for_site/live` | `target` |
| Difficulty for many keywords | `/v3/dataforseo_labs/google/bulk_keyword_difficulty/live` | up to 1,000 `keywords` |
| Intent for many keywords | `/v3/dataforseo_labs/google/search_intent/live` | up to 1,000 `keywords` |
| Volume history | `/v3/dataforseo_labs/google/historical_keyword_data/live` | since Aug 2021 |

Rank ideas by volume, difficulty (`keyword_difficulty`, 0–100), and intent. Group spelling variants that share one page.

## Competitors and gaps

| Need | Path | Notes |
| --- | --- | --- |
| Who competes for the same keywords | `/v3/dataforseo_labs/google/competitors_domain/live` | `target` |
| Who ranks for a keyword set | `/v3/dataforseo_labs/google/serp_competitors/live` | `keywords` array |
| Shared or gap keywords between two sites | `/v3/dataforseo_labs/google/domain_intersection/live` | `target1`, `target2`, `intersections: false` for gaps |
| Shared keywords between pages | `/v3/dataforseo_labs/google/page_intersection/live` | `pages` object |
| Best pages of a site | `/v3/dataforseo_labs/google/relevant_pages/live` | `target` |
| Subdomain split | `/v3/dataforseo_labs/google/subdomains/live` | `target` |
| Traffic for many domains at once | `/v3/dataforseo_labs/google/bulk_traffic_estimation/live` | up to 1,000 `targets` |
| Traffic over time | `/v3/dataforseo_labs/google/historical_rank_overview/live` | `target` |

## Backlinks

| Need | Path |
| --- | --- |
| Totals | `/v3/backlinks/summary/live` |
| Link list | `/v3/backlinks/backlinks/live` (`mode: "as_is"`, `limit`) |
| Referring domains | `/v3/backlinks/referring_domains/live` |
| Anchors | `/v3/backlinks/anchors/live` |
| Link competitors | `/v3/backlinks/competitors/live` |

Flag: domain-list spam pages ("Domains registered on <date>"), link sellers, site-wide sidebar or footer links, image-only links, and a high nofollow share.

## AI search visibility

| Need | Path |
| --- | --- |
| Mentions of a domain or keyword in ChatGPT / Google AI Overview | `/v3/ai_optimization/llm_mentions/target_metrics/live` (`platform`: `chat_gpt` or `google`) |
| Most-mentioned pages / domains / brands | `/v3/ai_optimization/llm_mentions/top_mentioned_pages/live`, `.../top_mentioned_domains/live`, `.../top_mentioned_brands/live` |
| Mentions over time | `/v3/ai_optimization/llm_mentions/historical/live` |
| What an AI model answers | `/v3/ai_optimization/{chat_gpt,claude,gemini,perplexity}/llm_responses/live` |
| AI search volume for keywords | `/v3/ai_optimization/ai_keyword_data/keywords_search_volume/live` |

LLM Mentions needs an active LLM Mentions subscription on the account. Check `user_data` if a call fails with an access error.

## Account

`GET /v3/appendix/user_data`: free. Balance, rate limits, subscriptions.
