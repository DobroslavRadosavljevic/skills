# States

Find every state, drive it for real, capture it. A state you did not see is a state you will build wrong.

## The matrix

Fill one row per part that changes. Capture each cell that applies (light and dark, phone and desktop where they differ).

| State | How to get it | What to capture |
| --- | --- | --- |
| Default | load | screenshot |
| Hover | real pointer move (the browser tool's mouse, not a class edit) | screenshot, timing if it animates |
| Focus-visible | Tab key, not a click | ring, order |
| Active / pressed | `mouse down`, hold, screenshot, `mouse up` | press scale, color |
| Selected / checked / open | the real control | screenshot |
| Disabled | a prop, an attribute in the DOM, or a story | screenshot, cursor, reachability |
| Loading | throttle the network (Slow 4G) or block a request | skeleton size vs final size |
| Empty | no data (filter to nothing, a fresh account) | the empty design |
| Error | block a request, bad input, offline | the message and where it sits |
| Overflow | long text, many items, one-letter names, huge numbers | wrapping, truncation, scroll |
| Few / one / zero items | filter, delete | layout per count |
| Resize | 375, 768, 1440, very wide; rotate | layout per size |
| RTL | `dir="rtl"` on the root, or the product's RTL | mirroring |
| Slow device | 4× CPU throttle | frame time, what degrades |
| Reduced motion | `prefers-reduced-motion: reduce` | what still moves |
| Zoom and text size | 200% zoom, larger default font | reflow, clipping |
| Keyboard-only flow | Tab, arrows, Enter, Escape, Home and End | full path through it |
| Screen reader | the accessibility tree ([browser.md](browser.md)) | roles, names, live regions |

## Find hidden states

- Read the DOM for state attributes: `data-state`, `data-*`, `aria-expanded`, `aria-selected`, `aria-pressed`, `aria-busy`, `disabled`.
- Read the CSS for state selectors: `:hover`, `:focus-visible`, `:active`, `:disabled`, `[data-state=…]`, `[aria-…]`, container and media queries.
- Read the component's props in its published code or docs: each boolean or enum prop is a state or a variant.
- Watch timers and data: counters, relative times, streaming text, presence dots change by themselves.

## Interaction log

While you drive it, log what changes in the DOM, so no state slips by:

```js
(() => {
  window.__changes = [];
  const t0 = performance.now();
  new MutationObserver((list) => {
    for (const m of list) {
      window.__changes.push([
        Math.round(performance.now() - t0),
        m.type,
        m.target.nodeName,
        m.attributeName ?? "",
        m.attributeName
          ? String(m.target.getAttribute(m.attributeName)).slice(0, 60)
          : m.addedNodes.length,
      ]);
    }
  }).observe(document.body, {
    subtree: true,
    attributes: true,
    childList: true,
    characterData: true,
  });
  return "ok";
})();
```
