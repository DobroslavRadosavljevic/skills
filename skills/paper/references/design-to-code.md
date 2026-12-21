# Paper ↔ code

## Implement a design

1. Identify the exact screen, states and viewport. Read the tree and capture a baseline. Use `export_jsx({fileId, nodeId, styles: "inline"})` or `styles: "tailwind"` for implementation. For a reusable definition use `export_jsx_component` with its `componentId`. Keep `get_jsx` for canvas inspection.
2. Read the notes beside the module. Dependencies may be inlined as functions. Nested overrides can flatten instances into rendered markup. Map each back to the real component only if it can express those states. Compare actual props, composition, theme and context. Preserve meaningful differences.
3. Read `get_computed_styles` for ambiguous geometry and `get_fill_image` for originals. Translate into project components, semantic controls, responsive layout and existing tokens. Check the running UI at matching widths, including wrapping, focus and interaction states. Report any behavior inferred from static artboards.

## Bring UI into Paper

- For a rendered page, Snapshot captures editable layers including formatted text. If local capture is blocked, check the page's origin policy for `https://app.paper.design`. For reusable components start from the implementation, styles, stories and real usages. Render the relevant states, resolve inherited CSS, build dependencies first and check the zero-prop preview.
- For a Figma transfer use clipboard paste for manual import. Before agent import read `figma-import`. Resolve Figma variables, classes, dimensions and fonts to concrete CSS. Map auto layout to flex and verify the imported result against the source. Never pass unresolved external variables.
- For tokens compare `get_tokens` JSON with `format: "css"` or `"tailwind"` for CSS variables or Tailwind v4 `@theme`. Filter by `types` or `namePattern`. Diff names, roles, units and alias chains. Confirm the intended direction before writing. `create_tokens` takes type/name/value entries. `set_tokens` addresses the full CSS variable name with `value`, `newName` or `delete`. Reference another token via `var(--name)`. Inspect each result and reread the affected subset.
- For a translucent token color use `color-mix(var(--color-primary) 40%, transparent)`, or an opacity token such as `var(--opacity-muted)` in place of the percentage. It multiplies the color's own opacity.
- File-scoped results carry a `contentHash` of the file's tokens. If it changes from your last token read and you didn't cause it, someone else edited them. Rerun `get_tokens` before relying on names or values.

## Link and sync

Read `components/creating`. A source link records provenance. Sync only on request.

- Follow re-exports. Verify a real call site or story for each parent and child separately. Leave visual approximations unlinked. Cite the checked export and usage.
- Read the whole link via `get_jsx_component`. `set_component_link` replaces it. Use `exportName` as exposed to the app (or `"default"`), plus repo-relative implementation `filePath` for local code or `importSource` and installed `version` for packages. Preserve applicable metadata. `link: null` clears it.
- Recheck identity in the target checkout. Compare linked revision to working tree with `git diff "$commit" -- ":(top,literal)$filePath"` for a verified commit, or compare sources directly. Reconcile changes on both sides. Retain Paper element IDs, app behavior and existing callers. Leave installed package files alone.
- Verify representative instances and actual app usage before refreshing the full link. Record only a commit that contains the synchronized changes. Report remaining drift or unverifiable links.
