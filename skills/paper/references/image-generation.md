# Images and shaders

## Choose the operation

- Existing asset: use a public URL or absolute `paper-asset:///…` path on a local design layer. For a reversible look use `update_styles` with e.g. `filter: "grayscale(100%) blur(2px)"`. Restore the original filter to undo.
- Live effect: read `components/shaders` and `components/shaders/<Name>` for exact prop ranges. Import by name, e.g. `import MeshGradient from 'paper:shaders/MeshGradient'`. Give it dimensions or absolute inset zero inside a sized parent. Overlay content as siblings. Tune with `update_props`. Use `speed={0}` and `frame` in milliseconds for a still.
- Generated content: require an explicit request and read `image-generation` for current models, usage and aspect ratios. Otherwise use existing assets or simple placeholders. Generate on an ordinary design layer. Local and generation URLs can render as missing inside component code, instance props or slots. Use a collaborator-accessible HTTPS or data URL there.

## Generate once, verify before retrying

1. Honor the requested model. Otherwise use the newest highest-quality OpenAI model available for the operation (Big for stills, edit model for references, GIF model for loops). For editable SVG use Quiver Arrow Telos or its edit variant via `<img>` only. State model and estimated usage before a batch. At most ten per call. Exceeding remaining usage or the count rejects the whole batch.
2. Build `paper-gen://MODEL?prompt=ENCODED&aspect_ratio=16:9` with a URL-encoded prompt. Place in `<img src="…" />` via `write_jsx` or a raster `backgroundImage` URL. For new cutouts request a transparent background, isolated subject, no floor or shadow. Size SVGs with styles.
3. For variants, background removal or vectorization create a **new node** using an edit model and `&reference_nodes=ID1,ID2`. Pick narrow references. Descendant images count, the first determines aspect ratio and reference text joins the prompt. Text-only models ignore image references. Treat edits as redraws and inspect logos, lettering and edges.
4. Read warnings even on success. A node may exist without generation. Poll `get_node_info` for `imageGeneration.status` until `ready` or `error`. If still processing after a reasonable wait, report pending. Never blindly resubmit a URL, each write can spend usage again. Screenshots and exports don't wait.
5. Check `imageGeneration.output`. For SVG inspect `get_jsx` and export SVG. For raster retrieve `originalUrl` from `get_fill_image`. The JPEG preview loses alpha and may be resized. Verify the original's alpha, edge quality or animation frames before conversion. Report model, usage and saved paths.

## Exhausted Paper usage

For requested raster work when Paper explicitly runs out, retain the user's Codex CLI route where available and permitted. Announce the switch and separate plan usage. In a scratch directory use `codex exec` with the image request and an explicit destination, adding `-i source.png` for edits. Verify the produced file and place it on a local design layer or in the requested repo. Report its actual origin. If unavailable, or editable SVG is required, explain the limitation. Never silently substitute raster for vector.
