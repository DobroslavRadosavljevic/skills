---
name: data-for-seo
description: "Enforces the DataForSEO MCP server as the only source of SEO data: rankings, ranked keywords, search volume, keyword difficulty, SERPs, competitors, keyword gaps, backlinks, referring domains, traffic estimates, on-page checks, and AI search (LLM mentions in ChatGPT, Google AI Overview). Use when the user asks how a site or page ranks, what keywords it ranks for, keyword research or ideas, search volume, who ranks for a query, competitor or gap analysis, backlink or link audits, domain authority, organic traffic, or AI visibility; or says DataForSEO, data for seo, SERP, or rank check. Do not guess SEO numbers from memory or from web search when the MCP is available."
---

# DataForSEO

Use the **DataForSEO MCP server** for every SEO number you report. It returns live and database data from DataForSEO's API: Google SERPs, the DataForSEO Labs keyword and ranking database, backlinks, on-page checks, and AI search data.

**Hard gate:** Do not state rankings, search volumes, traffic, difficulty, or backlink counts until a DataForSEO MCP call has returned them for this task. If the MCP is not available, stop and follow [mcp-setup.md](references/mcp-setup.md). Do not fill the gap from memory, from web search snippets, or from other SEO tools' public pages.

## Workflow

1. **Confirm the MCP.** Find the DataForSEO server and its tools: `api_request`, `docs_index`, `docs_list_sections`, `docs_search`. If it is missing, not authorized, or fails, follow [mcp-setup.md](references/mcp-setup.md).
2. **Frame the question.** Write down the targets (domain, subdomain, or URL), the market (`location_code`, `language_code`; default `2840` / `en` for Google US), and the job: rank check, keyword list, keyword research, competitor gap, backlinks, or AI visibility. Ask only questions that change the calls.
3. **Pick endpoints.** Use the recipe in [recipes.md](references/recipes.md) for the job. When an endpoint or field is not in the recipes, call `docs_index` (filter by `section`) and `docs_search` for its page. Do not guess paths or field names.
4. **Check cost first.** Most calls cost money from the user's balance. Read [cost-and-limits.md](references/cost-and-limits.md). Tell the user before a run that is large or repeated. Use small `limit` values for a first look.
5. **Call `api_request`.** One task per call on `/live` endpoints. Run independent calls in parallel.
6. **Handle large responses.** Keyword and backlink lists are often hundreds of KB. Never read them raw into context. Save them and summarize with [scripts/ranked-keywords.mjs](scripts/ranked-keywords.mjs) or a short script of your own. See [cost-and-limits.md](references/cost-and-limits.md).
7. **Check the result makes sense.** Apply the checks in "Read data correctly" below before you report.
8. **Report.** Lead with the answer. Use tables. Name the market, the data source (Labs database or live SERP), and what was not checked. Save full lists as CSV files and link them.

## Read data correctly

- **Root domains include subdomains.** `ranked_keywords` and `domain_rank_overview` for `example.com` include `pro.example.com`. Split rows by the URL host before you compare a site with its subdomain.
- **New sites lag.** The Labs database updates on a cycle. A site a few weeks old can show zero keywords. Confirm with a live SERP call (`/v3/serp/google/organic/live/regular`) for its brand name before you say "it does not rank".
- **Traffic is an estimate.** `etv` is estimated traffic from search volume and position. Call it "estimated visits", never real analytics.
- **Brand share.** Separate brand keywords (the site's name) from the rest. Brand traffic says little about SEO strength.
- **Backlink quality.** Check `referring_domains`, nofollow share, spam score, and where links sit (`aside`, `footer` = site-wide). Many links from few domains, or from domain-list spam pages, are weak.
- **Empty `.ai` responses.** The default trimmed format can drop fields (for example account data). Retry once with `noAiMode: true` and save the large result to a file.

## Enforcement rules

- **Must** call the DataForSEO MCP for every SEO metric you report, and name the endpoint used.
- **Must** set `location_code` and `language_code` explicitly on Labs, SERP, and Keywords Data calls.
- **Must** look up unknown endpoints and fields with `docs_index` / `docs_search` instead of guessing.
- **Must** keep raw responses over about 20 KB out of context. Save and summarize them with a script.
- **Must** tell the user the cost before large runs, and the approximate spend after the task.
- **Must not** invent, round up, or "estimate" SEO numbers that no call returned.
- **Must not** use web search results, memory, or third-party SEO sites as a substitute for the MCP while it is available.
- **If the MCP is unavailable:** report the blocker and the setup steps. Do not produce numbers.

## Verification

Before you finish:

- [ ] Every number in the report came from a DataForSEO MCP call in this task.
- [ ] Market (`location_code`, `language_code`) and source (Labs or live SERP) are stated.
- [ ] Subdomain rows were split from root-domain rows where both matter.
- [ ] Brand keywords were separated from the rest when traffic is discussed.
- [ ] Large lists were saved to files, not pasted raw.
- [ ] The user knows the approximate cost of the run.
