---
name: paper
description: >-
  Use Paper MCP for paper.design files, selections and artboards. Design or edit
  screens, extract and sync components, manage props, slots, overrides and tokens,
  import UI, place shaders, generate or edit images, address feedback, or export
  assets and code. Use for /paper, $paper and Paper canvas links. Excludes
  research papers, Paper.js and Minecraft Paper.
---

# Paper

## Establish context

1. Discover the connected Paper MCP tools by operation. Before any other Paper call, run `get_guide({topic: "paper-mcp-instructions"})` once per session. Reload if context was lost. Live schemas and guides govern syntax and limits. Never infer canvas state or invent IDs. For connection issues see [Paper operations](references/paper-app.md).
2. Start with `get_basic_info` for the active file. For an explicit target use `list_resources` or `open_file` by URL/ID and confirm the returned file and page. Paper links follow `/file/<fileId>/<pageId>/<nodeId>`, with page and last part optional. A last part starting with `c-` is a comment thread ID for `get_comment_thread`. Pin `fileId` wherever accepted and `pageId` on page-scoped work. Tabs can change mid-task. Follow the returned `guides`. Use `get_selection` when the user points to layers.
3. Inspect only the relevant subtree with `get_tree_summary`, `get_children` or `get_node_info`. Read values with `get_computed_styles`. Match components, fonts and tokens by purpose before creating anything. Screenshots establish visual quality, never exact CSS.

## Choose the edit

| Intent | Operation |
| --- | --- |
| Inspect or edit a placement | `get_jsx` shows IDs, imports, passed props and override comments. Use `update_props` for settings, `write_jsx` with `slot` for content. |
| Change all instances | `get_jsx_component` → edit in place with `write_jsx_component` and the same `componentId`. Preserve element `$id`s. |
| Change ordinary layers | Batch `update_styles`, `set_text_content` or `rename_nodes`. `move_nodes` preserves IDs. Use `duplicate_nodes` for independent copies. |
| Implement in a repo | `export_jsx` for a node or `export_jsx_component` for a definition. Verify linked exports and overrides before reuse. |

The user cannot undo agent changes. `delete_nodes` and `write_jsx` with `mode: "replace"` remove layers permanently. Change existing layers in place, and inspect the target before removing or replacing it. When a removal goes beyond the request, ask first or work on a duplicate.

- **Components** — Read [components](references/components.md) and `components/using` before editing a component design. Reuse existing definitions. In a layers-only file keep ordinary layers unless requested or importing reusable code. Direct edits inside rendered parts can mask future changes. Replacement loses identity and overrides.
- **Code, imports and tokens** — [Design ↔ code](references/design-to-code.md) covers source links, directional sync, Snapshot, Figma and token migration.
- **Images and motion** — [Images and shaders](references/image-generation.md) covers generation, cutouts, vectorization, GIFs and shader placement. Only generate on explicit request. Read `image-generation` first. Prefer the newest highest-quality OpenAI model for the requested raster operation.
- **File operations** — [Paper operations](references/paper-app.md) covers remote access, pages, bulk search, comments and asset delivery.

## Build and review

- For a new design without a detailed supplied system, post the main guide's brief before mutations. Include mood options and choice, palette with roles, type scale, spacing and direction. Read `mobile-status-bar` before mobile work. Check `get_font_family_info` before first typography styling. Use px for size and line height, em for tracking.
- `create_artboard` takes string dimensions. Add one visual group per `write_jsx` with `targetNodeId` and `mode: "insert-children"`. End the input with JSX, wrap multiple roots in a fragment, name layers with `layer-name`. Use inline style objects, `var(--token)`, flex, gap and padding. Avoid grid, tables, margins and inline layout. Reserve absolute positioning for overlap. Use SVG icons. Give repeated rows fixed nonshrinking icon and action cells, including empty ones.
- Rich text uses styled spans. Inspect `get_jsx` before changing copy. `set_text_content` takes `updates: [{nodeId, html}]` with **inner HTML** only. Preserve inline formatting, escape literal content and watch whitespace. Span backgrounds and layout styles are ignored. Use `<br />` for explicit JSX line breaks.
- After each section or meaningful group of edits, `get_screenshot` and give a one-line verdict covering spacing, typography, contrast, alignment, fit and repetition. Fix locally and recheck. Large nodes come back downsized and `scale` stops at 2, so inspect detail by capturing a child node or passing `region: {x, y, width, height}`, measured in 1x pixels from the node's top-left. For clipped flowing artboards set `height: "fit-content"`. Respect fixed viewports.
- After edits always call `finish_working_on_nodes` for the artboards you touched, including partial work. Report by page and layer name, never raw IDs. Mention shared changes, intentional overrides, unresolved issues and delivered paths.
