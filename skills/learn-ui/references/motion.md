# Motion

Enough to list every animation and measure its clock. For a motion that carries the design (a morph, a shared-element flight, a physics drag), go further: record at 60 fps, split into frames, study the first and last frames at 4×, and fit the curve.

## Log every animation the page starts

Catches CSS transitions, CSS keyframe animations and WAAPI (Web Animations API), with their target, duration, delay, curve and properties. Install it, trigger the motion with real input, then read `window.__an`.

```js
(() => {
  window.__an = new Map();
  const t0 = performance.now();
  const name = (e) =>
    e ? `${e.tagName}.${String(e.className).split(" ").slice(0, 2).join(".")}`.slice(0, 60) : "?";
  const tick = () => {
    const t = Math.round(performance.now() - t0);
    for (const a of document.getAnimations()) {
      const kind = a.animationName || a.transitionProperty || "waapi";
      const key = `${name(a.effect?.target)}|${kind}|${a.effect?.pseudoElement ?? ""}`;
      if (!window.__an.has(key)) {
        const timing = a.effect?.getTiming?.();
        const frame = a.effect?.getKeyframes?.()[0];
        window.__an.set(key, {
          start: t,
          duration: timing?.duration,
          delay: timing?.delay,
          easing: timing?.easing,
          props: frame
            ? Object.keys(frame).filter((k) => !["offset", "easing", "composite", "computedOffset"].includes(k))
            : [],
        });
      }
    }
    if (t < 4000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return document.visibilityState;
})();
// later: JSON.stringify([...window.__an])
```

No entry for an element that moves means JavaScript writes its styles (a JS animation library or rAF code). Sample it per frame instead.

## Sample an element every frame

```js
((sel = ".dialog", ms = 3000) => {
  window.__s = [];
  const t0 = performance.now();
  const tick = () => {
    const t = Math.round(performance.now() - t0);
    const el = document.querySelector(sel);
    if (el) {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      window.__s.push([t, Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), (+cs.opacity).toFixed(2), cs.transform.slice(0, 60)]);
    }
    if (t < ms) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return "ok";
})();
```

The first and last rows that change give the start, the end and the duration. Normalize progress `p = (value − from) / (to − from)` against time to see the curve: a value that passes 1 and settles back is a spring; one that stops at exactly 1 is a tween (its curve is the logged `easing`).

## Record and split

```bash
# record at 60 fps with the browser tool or a screen recorder, then:
ffmpeg -v error -i ref.mp4 -vf "scale=480:-1" frames/f%03d.png
# one contact sheet, 12 frames from frame 150
ffmpeg -v error -y -start_number 150 -i frames/f%03d.png -frames:v 12 -vf "tile=4x3" sheet.png
```

A screen recording drops frames when the main thread is busy. Confirm a jump with the per-frame sampler before you call the motion choppy.

## Write it down

One row per moving part, both directions: trigger, part, property, from → to, delay, duration, curve (or spring values), and what a reverse mid-flight does.
