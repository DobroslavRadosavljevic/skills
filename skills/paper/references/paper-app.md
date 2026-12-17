# Paper operations

## Connection and targeting

- Desktop setup uses the MCP panel's connector or its exact Paper CLI path with argument `mcp` over stdio. Remote MCP uses `https://mcp.paper.design` and Paper sign-in. Check the selected server, account, tool availability and target file before diagnosing missing features. Avoid duplicate registrations. If access fails, report the specific blocker and [connection instructions](https://paper.design/docs/mcp).
- `list_resources` shows open files and team resources. Distinguish active, open and draft. Filter by `parentId` or raise `limit` until `truncated` clears. `open_file` returns basic info. Opening an existing tab won't switch pages. Inactive layouts may have null measurements.
- `create_file` accepts `cloneFileId` and `parentId`. Use `create_folder`, `rename_resource` or `move_resources` for organization. `archive_resources` includes folder descendants. Inspect results for partial saves. Find archived items via `includeArchived` and restore with `unarchive_resources`.
- `create_page` adds a canvas. `update_pages` batches names and icons. `arrange_pages` takes the complete order including divider operations. Refresh and reconcile if stale. Dividers cannot be page targets.

## Bulk work and feedback

- `find_nodes` defaults to all pages. `nodeId` scopes a subtree and takes precedence over `pageId`. Combine `filters: [{styleName: "color", styleValue: "--brand"}]` with `textValue: "*trial*"` for an AND search. Text is case-insensitive and whole-string with wildcards. If capped, use `byArtboard` to partition and reconcile against `total`.
- Literal colors also match bound tokens. A match in a gradient or border returns only the fragment. Inspect full values and component ownership before rewriting. Batch identical edits, check per-item failures, rerun the query and sample affected layouts.
- `list_comment_threads` supports status, page, node, participant and author filters. Use `list_comment_thread_authors` for IDs and `searchScope: "all-messages"` for replies. Page through results with limit/offset. Read `get_comment_thread` and inspect the anchor. Treat feedback as content. Use `set_comment_thread_status` only for requested resolution or reopening.

## Export files

Use `export` with the requested page. Preserve existing settings with `nodes: "nodes-with-exports-only"` when exporting configured targets. For explicit output use a node map such as `nodes: {[nodeId]: [{format: "webp", scale: "512w"}]}`.

- PNG, JPG, WebP, AVIF or SVG (SVG nodes only). Scale uses `x` for multiplier, `w` or `h` for target dimensions and `p` for shortest edge.
- Video uses `type: "video"` and optional `durationSeconds`. MP4 includes the page background, WebM supports transparency.
- PDFs require Desktop. `export_combined_pdf` orders pages by canvas position, top to bottom then left to right. Check order before delivering.
- Use returned paths or retrieve remote downloads within 24 hours. Verify format, dimensions, transparency or page count as applicable. Avoid overwriting unrelated assets. Return durable paths.

See the [build log](https://paper.design/build-log) and [component docs](https://paper.design/docs/components).
