# Close-up study

Look at the smallest details at high zoom, one detail at a time, until each one is a measured fact. A whole-component screenshot hides most of what makes a UI feel premium: a 1px inner highlight, a second shadow layer, a hairline that is 0.5px, an icon that sits 1px low. Do this pass before you map, plan or write the spec. The same tools work on the frames of a motion.

## The rules

- **Real pixels, not upscaled ones.** Render the page at a device scale of 4 (or more) and crop. Upscale a picture only when there is no page (an app, a video, an image), and then with nearest-neighbor, so each source pixel stays a sharp square.
- **One detail per crop.** A crop shows one join, one corner, one edge, one glyph or one icon. If two things compete in a crop, cut it again.
- **Every crop ends in a fact.** Write what you see as a number or a value (a width, an offset, a color, a count of layers), and confirm it against the computed style when there is a DOM. "Looks soft" is not a finding; "two shadows: 0 1px 0 white at 6% inside, 0 8px 24px black at 12% outside" is.
- **Go down a level until nothing new shows.** Component, then part, then edge, then pixel row. Stop on a detail only when a closer look adds no new fact.
- **Both themes, and each state that changes the detail.** A hover often changes only a 1px edge.
- **Name what you could not resolve.** A detail under one device pixel, a blurred video, a canvas with no source: say so in the spec.

## What to zoom into

Tick each one that the UI has. Each is a place where a rebuild goes wrong.

| Detail | What to find out |
| --- | --- |
| Outer edge | Border or ring or shadow line? Its width (1px, 0.5px), inside or outside the box, its color and opacity per theme |
| Inner edge | A top highlight, an inset shadow, a second ring; which side is lighter |
| Corners | The radius of each layer, and whether nested corners are concentric (inner = outer − inset); a clipped child; a squircle or a plain arc |
| Shadows | The count of layers; each layer's offset, blur, spread and color; where the shadow starts and ends |
| Fills | Flat, a gradient (its stops and angle), a noise or grain layer, a blur behind (`backdrop-filter`), a blend mode |
| Joins | Where two parts meet: a divider, a gap, an overlap, a seam, a double border |
| Icons | The size of the box and of the drawing, the stroke width, the optical offset from the text's center line, the pixel fit (sharp or blurred edges) |
| Text | The baseline against its neighbors, the cap height in the box, tracking, the font features in use (tabular numbers, ss01), the smoothing, the truncation mark, the underline's offset and thickness |
| Alignment | Shared edges and center lines across rows, to the pixel; an offset that is on purpose (optical) or a bug |
| Spacing | Each gap and padding, measured on the pixels, against the scale it follows (4px, 8px) |
| Focus ring | Its offset, width, color and radius, and how it follows the corner |
| State marks | What a hover, a press, a selected or a disabled state changes at the edge: 1px moves, a tint, a shadow step |
| Images and media | The crop, the corner clip, an inner border over the image, the placeholder color |
| Canvas and WebGL | The grain, banding, dither pattern, anti-aliasing at the shape's edge, the size of the backing store against the box |
| Scrollbars and fades | The cut edge: a fade (its length), a line, or a hard cut |
| Cursor and selection | The cursor per part, the text selection color, the caret |

## Capture at 4×

Set the device scale, then screenshot one element. The image holds 4 device pixels per CSS pixel (other browser tools: [browser.md](browser.md)):

```bash
agent-browser --session study set viewport 1440 900 4
agent-browser --session study screenshot ".card" /path/close/card-4x.png      # one element
agent-browser --session study set media dark
agent-browser --session study screenshot ".card" /path/close/card-4x-dark.png
agent-browser --session study set viewport 1440 900                           # back to 1x when done
```

Go to 8 for one small part (an icon, a corner). A very large image is slow to read: screenshot the part, not the page.

For a state, drive it for real first ([states.md](states.md)), hold it, then screenshot:

```bash
agent-browser --session study mouse move 420 310      # hover
agent-browser --session study screenshot ".row:nth-child(2)" /path/close/row-hover-4x.png
```

## Crop one detail

Get the detail's box from the page in CSS pixels, then multiply by the scale:

```js
(() => {
  const root = document.querySelector(".card").getBoundingClientRect();
  const r = document.querySelector(".card .badge").getBoundingClientRect();
  return JSON.stringify({
    x: r.x - root.x,
    y: r.y - root.y,
    w: r.width,
    h: r.height,
    dpr: devicePixelRatio,
  });
})();
```

```bash
# a 24 × 24 CSS px corner at the top left of the element, from the 4x image (96 × 96 device px)
magick card-4x.png -crop 96x96+0+0 +repage corner-tl.png
# the same crop, made bigger to read it: nearest-neighbor only
magick corner-tl.png -filter point -resize 800% corner-tl-big.png
```

Cut all four corners and each edge's middle, not one of each: sides often differ (a top highlight, a heavier bottom shadow).

## Read the pixels

A crop is still a look. Turn it into numbers:

```bash
# one pixel's color
magick card-4x.png -format "%[pixel:p{12,40}]\n" info:
# a row of pixels across an edge: count the pixels of each color to get a line's width
magick card-4x.png -crop 40x1+0+200 +repage txt: | awk '{print $1, $3}'
# a column down through a shadow: how far it reaches and how it falls off
magick card-4x.png -crop 1x160+400+3560 +repage txt: | awk '{print $1, $3}'
```

Divide a distance in device pixels by the scale to get CSS pixels. A line that is 2 device pixels wide at scale 4 is 0.5px. A line whose color is between the fill and the edge color is a thinner line, anti-aliased: read its real width from the computed style.

## Confirm in the DOM

Each look has a cause. Find it, so the spec names the rule, not the picture:

```js
((el = document.querySelector(".card")) => {
  const pick = (s) => ({
    border: `${s.borderTopWidth} ${s.borderTopStyle} ${s.borderTopColor}`,
    radius: s.borderRadius,
    shadow: s.boxShadow,
    outline: `${s.outlineWidth} ${s.outlineColor} ${s.outlineOffset}`,
    bg: s.backgroundImage === "none" ? s.backgroundColor : s.backgroundImage,
    backdrop: s.backdropFilter,
    filter: s.filter,
    blend: s.mixBlendMode,
    mask: s.maskImage,
    clip: s.clipPath,
    opacity: s.opacity,
    features: s.fontFeatureSettings,
    tracking: s.letterSpacing,
    smoothing: s.webkitFontSmoothing,
  });
  return JSON.stringify(
    {
      self: pick(getComputedStyle(el)),
      before: pick(getComputedStyle(el, "::before")),
      after: pick(getComputedStyle(el, "::after")),
    },
    null,
    1,
  );
})();
```

Pseudo-elements carry many of the small details (an inner ring, a highlight, a hit area): read `::before` and `::after` on every part, and the element's own extra layers (an absolutely placed child with `pointer-events: none`).

Check each nested corner: inner radius = outer radius − the inset between them. Write both numbers and whether they agree.

## No DOM

For an app, a video or an image there is nothing to render again, so work on the pixels you have:

- Take the largest source there is: a Retina screenshot, the video's original size, the app at its largest window. Never a thumbnail.
- Crop and enlarge with nearest-neighbor (`-filter point -resize 800%`), then read the pixels as above. Find the scale first from a known size (a system font, a standard icon).
- A compressed video smears 1px details. Say which details are below what the source can show.

On Windows, ImageMagick 7 is `magick`; `awk` comes with Git Bash or WSL, or read the `txt:` output directly.

## Write it down

Add a **close-up findings** table to the spec, one row per detail:

| Part | Detail | Finding (measured) | Cause (rule or layer) | Crop |
| --- | --- | --- | --- | --- |
| Card | Outer edge | 1px ring inside the box, black at 8% (light), white at 10% (dark) | `box-shadow: inset 0 0 0 1px …` on `::after` | `close/card-edge-top.png` |

A detail with no row was not studied. Only when the table covers every row of "What to zoom into" that applies, move on.
