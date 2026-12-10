# Frames

What a person sees, one frame at a time. Use it for every motion, and as the only source when there is no page to probe (a video, a GIF, an app).

## Record a page at 60 fps

```bash
agent-browser --session study open "https://example.com"
agent-browser --session study tab t1          # front the tab: a hidden tab does not animate (other tools: browser.md)
agent-browser --session study record start /path/ref.mp4 --fps 60
agent-browser --session study mouse move 120 400
agent-browser --session study mouse down
agent-browser --session study mouse up         # the trigger
agent-browser --session study wait 1500
agent-browser --session study press Escape     # the other direction
agent-browser --session study wait 1200
agent-browser --session study record stop
```

Keep the viewport the same for the reference and the rebuild (`set viewport 1440 900`), and record a phone size too (`set viewport 390 844`).

A screencast drops frames when the main thread is busy. Before you blame the motion, confirm a jump with the per-frame sampler in dom-probes.md.

## Split into frames

```bash
mkdir -p frames
ffmpeg -v error -i ref.mp4 -vf "scale=480:-1" frames/f%03d.png
```

Find the frames that move (a change in file size is a cheap, good signal):

```bash
python3 -c "
import os
fs = sorted(os.listdir('frames')); s = [os.path.getsize('frames/' + f) for f in fs]
print([i for i in range(1, len(s)) if abs(s[i] - s[i - 1]) > 150])"
```

Full-size frames for a close look:

```bash
ffmpeg -v error -i ref.mp4 -vf "select='between(n\,133\,136)'" -fps_mode passthrough big/f%02d.png
```

## Contact sheets

One image per direction, every frame or every second frame, read left to right:

```bash
# every frame, 4 across, 3 down, starting at frame 150
ffmpeg -v error -y -start_number 150 -i frames/f%03d.png -frames:v 12 -vf "tile=4x3" open.png
# every second frame
ffmpeg -v error -y -start_number 150 -i frames/f%03d.png -frames:v 16 -vf "select='not(mod(n\,2))',tile=4x2" open.png
```

Make the same sheets for the reference and the rebuild, from the same frame offsets after the trigger, and look at them side by side. Name what differs per frame: the box, the content, the backdrop, the side parts, the end.

## Close-up frames

Zoom in on space and on time, one part at a time, until each small thing the motion does is a measured fact. A contact sheet at 480px shows the big move; it hides a 1px overshoot, a one-frame jump at the start, text that shimmers while it scales, the moment a crossfade dips. Do this pass before you fit curves or write the spec.

The rules: **real pixels** (render at a device scale of 4, or crop full-size frames; enlarge only with nearest-neighbor), **one detail per crop**, and **every crop ends in a fact** (a number, not "looks soft").

### What to zoom into

| Moment | What to find out |
| --- | --- |
| The first 3 frames | Does it start from rest or jump? What moves first, by how many px? Is there a delay frame? An anticipation (a move the other way)? |
| The last 6 frames | The overshoot in px and how many times it crosses the end; the last frame that changes; a sub-pixel snap or a text re-render at the end |
| The middle of a crossfade | Both layers at 50%: a dip in opacity (the background shows through), a double image, a blur in between |
| Edges while it scales | Text and icons: do they blur, shimmer or stay sharp? Does the border get thicker (a scaled 1px line)? Do the corners stretch (a scaled radius)? |
| The clip edge | A `clip-path`, a mask or an `overflow` cut: hard or soft, and where it sits on each frame |
| Shadow and blur | Does the shadow move, grow or fade with the part? Does a `backdrop-filter` keep up or lag a frame? |
| Stagger | The offset between neighbors in ms and in frames; the same for all, or growing |
| Order of layers | The frame where one part goes above another; a one-frame flash of the wrong layer |
| The origin | The point that does not move while it scales or turns: measure it, never assume the center |
| Color on the way | The in-between colors of a color change (through grey? through the brand hue?) |
| Parts that do not move | What stays still to the pixel while its neighbors move: it is as much a part of the look |

### In space: real pixels of one part

For CSS and WAAPI motion, freeze and seek (dom-probes.md), then screenshot one element at a device scale of 4:

```bash
agent-browser --session study set viewport 1440 900 4
# trigger the motion, then per step:
agent-browser --session study eval '__seek(0)'  && agent-browser --session study screenshot ".dialog" close/open-000.png
agent-browser --session study eval '__seek(16)' && agent-browser --session study screenshot ".dialog" close/open-016.png
```

For JavaScript-driven motion there is nothing to seek, so crop the recording. Record at the largest size (check what you got: `ffprobe -v error -show_entries stream=width,height -of csv=p=0 ref.mp4`), keep the frames at full size, crop to one part and enlarge with nearest-neighbor:

```bash
# a 200 × 120 region at 640, 300, every frame from 150 to 173, each pixel 4 × 4
ffmpeg -v error -i ref.mp4 -vf "select='between(n\,150\,173)',crop=200:120:640:300,scale=iw*4:ih*4:flags=neighbor" \
  -fps_mode passthrough close/f%03d.png
# the same frames as one sheet, 6 across
ffmpeg -v error -y -i close/f%03d.png -frames:v 1 -vf "tile=6x4" close/open-zoom.png
```

When the recording is too small to show the detail, make the part fill it: set a viewport just larger than the component, so every recorded pixel is spent on it.

### In time: under one frame

A 60 fps recording has one sample every 16.7 ms; a 150 ms motion is only 9 frames. Get more:

- **Seek in small steps.** With `__seek`, step by 4 ms (or 2 ms) through the first 50 ms, the last 100 ms and any turn. Read the rect, opacity and transform at each step, not only the picture.
- **Slow the clock.** For CSS and WAAPI motion, set `playbackRate` before it matters, record, then multiply the times back:

  ```js
  (() => {
    for (const a of document.getAnimations()) a.updatePlaybackRate(0.1);
    return "ok";
  })();
  ```

  Animations that start later need the probe again (run it in the animation log's start hook, or right after the trigger).

- **JavaScript motion:** the per-frame sampler (dom-probes.md) is the finest clock there is. Run the motion 5 times and merge the samples by time since the trigger: the frames land at different offsets, so the merged set is denser than one run.
- **Apps:** the platform's slow animations (see "Desktop and phone apps").

### Read it as numbers

```bash
# one pixel's color
magick close/f010.png -format "%[pixel:p{12,40}]
" info:
# a row of pixels across an edge: count the pixels of each color to get its position and width
magick close/f010.png -crop 40x1+0+200 +repage txt:
```

Divide a distance in device pixels by the scale to get CSS pixels.

Per close-up frame, measure, do not describe: the edge position in px, the opacity from a pixel's color against the two end colors, the overshoot as the largest distance past the end value. Put them next to the sampler's values for the same time: where the picture and the samples disagree, one of them is wrong (a dropped frame, a `clip-path` the rect ignores, a transform on a parent).

### Write it down

Add a **close-up findings** table to the motion spec, one row per detail: part, moment (ms), measured finding, cause (the property and rule), frame or sheet path. A row of "What to zoom into" that applies and has no finding was not studied.

## Video and GIF files

```bash
ffprobe -v error -show_entries stream=r_frame_rate,nb_frames:format=duration -of csv=p=0 in.mp4
ffmpeg -v error -i in.gif -fps_mode passthrough frames/f%03d.png   # a GIF keeps its own frame delays (-vsync is gone in ffmpeg 7+)
ffmpeg -v error -i in.mp4 -vf "fps=60,scale=480:-1" frames/f%03d.png
```

Without a DOM, measure by pixels. For shapes on a flat background, run [video-edges.py](../scripts/video-edges.py): it streams the frames through ffmpeg (no Pillow needed), finds each listed row's left and right edge per frame, writes them as JSON and prints the frames where each width turns (about 0.4 s for 360 frames at 720 × 900):

```bash
python3 -I <this skill's folder>/scripts/video-edges.py in.mp4 130,290,450 edges.json   # "python" on Windows
```

For one box, ffmpeg's `cropdetect` also works. Convert frame numbers to ms with the frame rate, then fit the curve (curves.md). A width that bounces sharply off a minimum and is flat at its maximum is `D + L·|cos θ|`: a 3D turn, not a 2D tween.

## Desktop and phone apps

- macOS: record the screen (`screencapture -v out.mov`, or QuickTime), or take rapid screenshots with a desktop-control tool; then split frames as above.
- Windows: the Snipping Tool's screen recording, Xbox Game Bar (Win+Alt+R), or `ffmpeg -f gdigrab -framerate 60 -i desktop out.mp4`.
- Linux: `ffmpeg -f x11grab -framerate 60 -i :0.0 out.mp4` (X11), or the desktop's recorder on Wayland.
- iOS Simulator: `xcrun simctl io booted recordVideo out.mp4`, stop with Ctrl-C.
- Android emulator: `adb shell screenrecord /sdcard/out.mp4`, then `adb pull`.
- Slow the motion when the platform allows it (iOS Simulator: Debug › Slow Animations; Android: Developer options › Animator duration scale), measure, then divide the times back.
