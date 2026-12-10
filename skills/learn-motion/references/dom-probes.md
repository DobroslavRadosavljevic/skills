# DOM probes

Scripts to paste into the page: a browser tool's eval, Playwright's `page.evaluate`, or the DevTools console ([browser.md](browser.md)). Wrap each in an IIFE so a second run does not hit "already declared".

Before every probe: the tab must be visible.

```js
document.visibilityState; // must be "visible"; front the tab first
```

## Log every animation the page starts

Catches CSS transitions, CSS keyframe animations and WAAPI, with their target, property, duration, delay, curve and keyframe properties. Install it, trigger the motion, read `window.__an`.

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
        const props = a.effect?.getKeyframes?.()[0];
        window.__an.set(key, {
          start: t,
          type: a.constructor.name,
          duration: timing?.duration,
          delay: timing?.delay,
          easing: timing?.easing,
          props: props
            ? Object.keys(props).filter(
                (k) => !["offset", "easing", "composite", "computedOffset"].includes(k),
              )
            : [],
        });
      }
    }
    if (t < 4000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return "ok";
})();
// later: JSON.stringify([...window.__an])
```

No entries for the moving element means JavaScript writes its styles (a JS library, or rAF code): use the sampler below.

## Sample elements every frame

Record what a person sees: rect, opacity, transform, clip, radius. Pick the selectors first (inspect the element: `document.elementsFromPoint(x, y)`).

```js
(() => {
  window.__s = [];
  const t0 = performance.now();
  const pick = { box: ".dialog-block", content: ".dialog-content", scrim: ".scrim" }; // edit
  const read = (el) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return [
      Math.round(r.x),
      Math.round(r.y),
      Math.round(r.width),
      Math.round(r.height),
      (+cs.opacity).toFixed(2),
      cs.transform.slice(0, 60),
      cs.clipPath.slice(0, 60),
      cs.borderRadius,
    ];
  };
  const tick = () => {
    const t = Math.round(performance.now() - t0);
    const row = [t];
    for (const sel of Object.values(pick)) row.push(read(document.querySelector(sel)));
    window.__s.push(row);
    if (t < 3000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  return document.visibilityState;
})();
// later, changed frames only:
// JSON.stringify(window.__s.filter((x, i, a) => i === 0 || JSON.stringify(x.slice(1)) !== JSON.stringify(a[i - 1].slice(1))))
```

Install the sampler, then trigger the motion with a real input (the browser tool's mouse down and up, a key press), not `el.click()`, when the page reacts to pointer events.

## Freeze and seek CSS and WAAPI motion

For exact still frames: pause every animation, set its time, screenshot, repeat.

```js
(() => {
  window.__seek = (ms) => {
    for (const a of document.getAnimations()) {
      a.pause();
      a.currentTime = ms; // local time, includes the delay
    }
  };
  return "ok";
})();
// trigger the motion, then: __seek(0); screenshot; __seek(60); screenshot; …
```

This does not stop JavaScript-driven motion. For that, record video (see frames.md) or, if the page uses a CSS variable driven by JS, write the variable by hand to the value you want and screenshot.

## Read the rules

The CSS behind a motion: transitions, delays, curves, the variables they read.

```js
(() => {
  const hits = [];
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        const text = rule.cssText;
        if (/dialog-block|dialog-content/.test(text) && text.length < 800) hits.push(text); // edit the pattern
      }
    } catch {
      // a cross-origin sheet: read it from the network tab instead
    }
  }
  return JSON.stringify(hits);
})();
```

Then read the variables on the element (`getComputedStyle(el).getPropertyValue("--morph")`) and walk up the tree for each one. Also check the page's scripts for the library: `motion`, `framer-motion`, GSAP (`window.gsap`), `react-spring`, anime.js, Lottie, view transitions (`document.startViewTransition`, `::view-transition-*` rules).

## Watch a view transition

```js
(() => {
  const start = document.startViewTransition?.bind(document);
  if (!start) return "no view transitions";
  document.startViewTransition = (arg) => {
    const t = start(arg);
    t.ready.then(() => {
      window.__vt = document
        .getAnimations()
        .filter((a) => a.effect?.pseudoElement)
        .map((a) => [
          a.effect.pseudoElement,
          a.effect.getTiming().duration,
          a.effect.getTiming().delay,
        ]);
    });
    return t;
  };
  return "ok";
})();
```

## Frame cost

Is it smooth, and if not, what runs?

```js
(() => {
  window.__lf = [];
  const t0 = performance.now();
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      window.__lf.push([
        Math.round(e.startTime - t0),
        Math.round(e.duration),
        Math.round(e.blockingDuration ?? 0),
        (e.scripts ?? [])
          .slice(0, 3)
          .map((s) => `${s.sourceFunctionName || s.invoker}:${Math.round(s.duration)}`),
      ]);
    }
  }).observe({ type: "long-animation-frame", buffered: false });
  return "ok";
})();
```

Also sample frame gaps in the rAF sampler (a gap over 20 ms is a dropped frame), and for the full picture record a performance trace ([browser.md](browser.md)) and read the main thread: style, layout, paint, script per frame. For the final number, trace a production build with a 4× CPU throttle, never a dev server.

## Hit testing during a motion

What a press lands on mid-flight (a closing layer may be inert, an element hidden):

```js
document
  .elementsFromPoint(x, y)
  .slice(0, 8)
  .map((e) => {
    const cs = getComputedStyle(e);
    return `${e.dataset?.slot || e.tagName} o=${cs.opacity} v=${cs.visibility} pe=${cs.pointerEvents}`;
  });
```
