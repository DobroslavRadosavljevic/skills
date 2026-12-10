# Inspect

How to read a UI's structure and look exactly. Probes run in the page: a browser tool's eval, Playwright's `page.evaluate`, or the DevTools console ([browser.md](browser.md)). Wrap each in an IIFE. Front the tab first.

## Find the root

```js
// what sits under a point, top first
document
  .elementsFromPoint(x, y)
  .slice(0, 10)
  .map((e) => `${e.tagName}.${String(e.className).slice(0, 60)}`);
```

Pick the component's root, then dump its tree.

## Dump the tree with boxes and key styles

```js
((root = document.querySelector("SELECTOR"), depth = 6) => {
  const out = [];
  const walk = (el, d) => {
    if (d > depth) return;
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    out.push(
      `${"  ".repeat(d)}${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} ` +
        `[${[r.x, r.y, r.width, r.height].map(Math.round)}] ` +
        `role=${el.getAttribute("role") ?? ""} ${cs.display} ${cs.position} ` +
        `pad=${cs.padding} gap=${cs.gap} radius=${cs.borderRadius} bg=${cs.backgroundColor} ` +
        `color=${cs.color} font=${cs.fontFamily.split(",")[0]} ${cs.fontSize}/${cs.lineHeight} ${cs.fontWeight}`,
    );
    for (const c of el.children) walk(c, d + 1);
  };
  walk(root, 0);
  return out.join("\n");
})();
```

## Read the tokens

CSS custom properties on the root and the component, with their values:

```js
(() => {
  const vars = new Map();
  for (const sheet of document.styleSheets) {
    try {
      for (const rule of sheet.cssRules) {
        if (!rule.style) continue;
        for (const name of rule.style)
          if (name.startsWith("--")) vars.set(name, rule.style.getPropertyValue(name).trim());
      }
    } catch {}
  }
  return JSON.stringify([...vars].slice(0, 300));
})();
```

Also read the computed value on the element (`getComputedStyle(el).getPropertyValue("--x")`): a token may be set per theme or per component.

## Read the rules for a part

```js
((pattern = /card|card-header/) => { // edit the pattern
  const hits = [];
  for (const sheet of document.styleSheets) {
    try {
      for (const r of sheet.cssRules)
        if (pattern.test(r.cssText) && r.cssText.length < 1200) hits.push(r.cssText);
    } catch {}
  }
  return hits.join("\n\n");
})();
```

Tailwind sites put the look in class names: read the element's `className` and map each utility.

## Fonts and assets

```js
(() =>
  JSON.stringify({
    fonts: [...document.fonts]
      .filter((f) => f.status === "loaded")
      .map((f) => `${f.family} ${f.weight} ${f.style}`),
    images: [...document.images].map((i) => i.currentSrc).slice(0, 30),
    svgs: document.querySelectorAll("svg").length,
  }))();
```

## Capture

- Screenshot every state at 375, 768 and 1440 wide, light and dark. Then do the close-up study of every small detail at 4× and more: [close-up.md](close-up.md).
- Record motion and interaction at 60 fps; split frames and make contact sheets as in [motion.md](motion.md#record-and-split).

## No DOM

For an app, a video or an image: capture frames ([motion.md](motion.md#record-and-split); for apps, the OS or simulator screen recorder), then measure on the pixels: crop, read colors with an image tool, measure distances in px against a known size (a system font size, an icon of known size) to get the scale. Name what you could not measure.
