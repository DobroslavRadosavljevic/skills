# Tech

What a UI is built with, with evidence. Name where you saw each fact.

## Framework and libraries from the page

```js
(() =>
  JSON.stringify({
    react:
      !!document.querySelector("[data-reactroot], #__next, #root") ||
      Object.keys(document.body).some((k) => k.startsWith("__react")),
    next: !!window.__NEXT_DATA__ || !!document.querySelector("script[src*='/_next/']"),
    vue: !!window.__VUE__,
    svelte: !!document.querySelector("[class*='svelte-']"),
    tanstack: !!window.__TSR_ROUTER__ || !!document.querySelector("script[src*='tanstack']"),
    framerMotion: !!document.querySelector("[data-framer-appear-id], [style*='--motion']"),
    gsap: !!window.gsap,
    three: !!window.THREE,
    lottie: !!window.lottie,
    scripts: [...document.scripts]
      .map((s) => s.src)
      .filter(Boolean)
      .slice(0, 40),
  }))();
```

Then read the bundles for fingerprints:

```bash
# list the page's JS chunks, then search them for library names and versions
# in the page: performance.getEntriesByType("resource").map(e => e.name).filter(n => n.endsWith(".js"))
curl -s <chunk-url> | grep -oE '(framer-motion|motion|gsap|three|ogl|@react-three/fiber|lottie|d3-[a-z]+|zustand|jotai|radix-ui|@base-ui|react-aria|tailwind-merge|class-variance-authority)[^"]{0,20}' | sort | uniq -c | sort -rn | head
```

Source maps: if a chunk ends with `//# sourceMappingURL=…`, fetch the map; its `sources` list names every module and package path, the clearest evidence there is.

Global CSS fingerprints: Tailwind (utility class names, `--tw-*` variables), CSS modules (hashed class names), styled-components (`sc-` classes), vanilla-extract, Panda.

## Canvas and WebGL

A `<canvas>` with no DOM inside is drawn by code. Find out how:

```js
(() => {
  const c = document.querySelector("canvas");
  const gl = c?.getContext("webgl2") || c?.getContext("webgl");
  const dbg = gl?.getExtension("WEBGL_debug_renderer_info");
  return JSON.stringify({
    size: [c?.width, c?.height],
    css: [c?.clientWidth, c?.clientHeight],
    dpr: devicePixelRatio,
    gl: !!gl,
    renderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : null,
  });
})();
```

Read the shaders: install this before the page creates its context (an init script: see [browser.md](browser.md), or CDP `Page.addScriptToEvaluateOnNewDocument`), then reload.

```js
(() => {
  window.__shaders = [];
  for (const Ctx of [WebGLRenderingContext, WebGL2RenderingContext]) {
    const source = Ctx.prototype.shaderSource;
    Ctx.prototype.shaderSource = function (shader, text) {
      window.__shaders.push(text);
      return source.call(this, shader, text);
    };
    const uniform = Ctx.prototype.getUniformLocation;
    Ctx.prototype.getUniformLocation = function (program, name) {
      (window.__uniforms ??= new Set()).add(name);
      return uniform.call(this, program, name);
    };
  }
})();
// later: window.__shaders.join("\n\n-----\n\n"), [...window.__uniforms]
```

From the shader read: the technique (noise, flow field, distortion, ray march), the uniforms (time, mouse, resolution, colors, speed), and what JS feeds them (pointer, scroll, time). Library hints: `ogl` (small `Renderer`, `Program`, `Mesh`), three.js (`#include` chunks, `modelViewMatrix`), PixiJS, regl. Note the frame cost (a performance trace, or a `long-animation-frame` observer) and the DPR it renders at.

## Published sources

Component libraries often publish the code: a docs page with a "code" tab, a CLI registry (shadcn registry JSON at `/r/<name>.json`), an npm package, a GitHub repo. Read them (read only), note the license, and compare with what the live page does: the published code may lag or differ.

## Target side

For each technique, name what the target project would use (its components, primitives, tokens, animation and WebGL libraries), and check any new library first: maintained (recent commits and releases), license, size.
