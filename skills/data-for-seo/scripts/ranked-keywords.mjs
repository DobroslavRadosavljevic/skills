#!/usr/bin/env bun
/**
 * Summarize a saved DataForSEO Labs `ranked_keywords` response without loading it into an agent's context.
 *
 * Why: a 1,000-row response is about 2 MB of JSON (roughly 3.5 KB per row), far past any tool-result limit.
 * This script reads it once, writes a flat CSV, and prints a short summary.
 *
 * Input: a file whose text contains the response JSON. Any text before the first `{` (for example a
 * "Warning:" line the MCP server adds) is skipped. Accepts both the MCP's trimmed shape (`items` at the top)
 * and the full API shape (`tasks[0].result[0].items`).
 *
 * Usage: bun ranked-keywords.mjs <saved-response> <out.csv> [--brand "<regex>"]
 */
import { readFileSync, writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const brandFlag = args.indexOf("--brand");
const brand = brandFlag === -1 ? null : new RegExp(args[brandFlag + 1], "i");
const [input, output] = args.filter((_, index) => brandFlag === -1 || (index !== brandFlag && index !== brandFlag + 1));

if (!input || !output) {
  console.error('Usage: bun ranked-keywords.mjs <saved-response> <out.csv> [--brand "<regex>"]');
  process.exit(1);
}

const text = readFileSync(input, "utf8");
const start = text.indexOf("{");
if (start === -1) {
  console.error(`No JSON object found in ${input}`);
  process.exit(1);
}

let json;
try {
  json = JSON.parse(text.slice(start));
} catch (error) {
  console.error(`Could not parse JSON in ${input}: ${error.message}`);
  process.exit(1);
}

const items = json.items ?? json.tasks?.[0]?.result?.[0]?.items ?? [];
if (items.length === 0) {
  console.log(`No keywords in ${input} (status ${json.status_code ?? json.tasks?.[0]?.status_code}). A new site may not be in the Labs database yet; check a live SERP.`);
  process.exit(0);
}

const rows = items.map((item) => {
  const keyword = item.keyword_data ?? {};
  const serp = item.ranked_serp_element?.serp_item ?? {};
  const url = serp.url ?? "";
  const changes = serp.rank_changes ?? {};
  return {
    keyword: keyword.keyword,
    volume: keyword.keyword_info?.search_volume ?? 0,
    kd: keyword.keyword_properties?.keyword_difficulty ?? "",
    cpc: keyword.keyword_info?.cpc ?? "",
    position: serp.rank_group,
    etv: Number((serp.etv ?? 0).toFixed(1)),
    host: url.replace(/^https?:\/\//, "").split("/")[0],
    page: url.replace(/^https?:\/\/[^/]+/, "") || "/",
    intent: keyword.search_intent_info?.main_intent ?? "",
    change: changes.is_new ? "new" : changes.previous_rank_absolute ? changes.previous_rank_absolute - serp.rank_absolute : "",
  };
});

const columns = Object.keys(rows[0]);
const cell = (value) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
writeFileSync(output, `${[columns.join(","), ...rows.map((row) => columns.map((column) => cell(row[column])).join(","))].join("\n")}\n`);

const sum = (list) => list.reduce((total, row) => total + row.etv, 0).toFixed(0);
const isBrand = (row) => brand !== null && brand.test(row.keyword);
const nonBrand = rows.filter((row) => !isBrand(row));

console.log(`Wrote ${rows.length} rows to ${output}`);
console.log(`Top 3: ${rows.filter((row) => row.position <= 3).length} | Top 10: ${rows.filter((row) => row.position <= 10).length} | Estimated visits: ${sum(rows)}`);
if (brand) console.log(`Brand keywords: ${rows.length - nonBrand.length}, brand estimated visits: ${sum(rows.filter(isBrand))}`);

const hosts = Object.groupBy(rows, (row) => row.host);
console.log("\n## By host");
for (const [host, list] of Object.entries(hosts)) console.log(`${host} | keywords ${list.length} | est. visits ${sum(list)}`);

const show = (title, list) => {
  console.log(`\n## ${title}`);
  for (const row of list) console.log(`${row.keyword} | vol ${row.volume} | #${row.position} | kd ${row.kd} | ${row.host}${row.page}`);
};
const byVolume = (a, b) => b.volume - a.volume;
show("Top 10, by volume" + (brand ? " (no brand)" : ""), nonBrand.filter((row) => row.position <= 10).toSorted(byVolume).slice(0, 20));
show("Positions 11-30, by volume" + (brand ? " (no brand)" : ""), nonBrand.filter((row) => row.position > 10 && row.position <= 30).toSorted(byVolume).slice(0, 20));

const pages = Object.entries(Object.groupBy(rows, (row) => row.host + row.page))
  .map(([page, list]) => ({ page, count: list.length, etv: list.reduce((total, row) => total + row.etv, 0) }))
  .toSorted((a, b) => b.etv - a.etv)
  .slice(0, 15);
console.log("\n## Top pages by estimated visits");
for (const page of pages) console.log(`${page.page} | keywords ${page.count} | est. visits ${page.etv.toFixed(0)}`);
