# Browser

The probes in this skill are plain JavaScript and the captures are plain screenshots and recordings. Run them with whatever browser automation the environment has. The examples use agent-browser; this table maps each step to Playwright and to DevTools by hand.

| Step | agent-browser | Playwright (`page`) | DevTools by hand |
| --- | --- | --- | --- |
| Open | `agent-browser --session study open <url>` | `await page.goto(url)` | address bar |
| Front the tab | `agent-browser tab <id>` | `await page.bringToFront()` | click the tab |
| Viewport | `set viewport 1440 900` | `await page.setViewportSize({ width: 1440, height: 900 })` | device toolbar |
| Device scale 4 | `set viewport 1440 900 4` | new context with `deviceScaleFactor: 4` | device toolbar › DPR |
| Dark scheme | `set media dark` | `await page.emulateMedia({ colorScheme: "dark" })` | Rendering › prefers-color-scheme |
| Run a probe | `eval '<js>'` | `await page.evaluate(() => …)` | Console |
| Script before load | `--init-script <file>` | `await page.addInitScript({ path })` | Sources › Snippets, then reload with a breakpoint |
| Screenshot an element | `screenshot ".card" out.png` | `await page.locator(".card").screenshot({ path })` | Elements › Capture node screenshot |
| Pointer | `mouse move x y`, `mouse down`, `mouse up` | `page.mouse.move(x, y)`, `.down()`, `.up()` | the real mouse |
| Key | `press Tab` | `await page.keyboard.press("Tab")` | the real keyboard |
| Record video | `record start out.mp4 --fps 60` … `record stop` | context with `recordVideo: { dir, size }` (25 fps, so prefer the sampler for timing) | OS screen recorder |
| Trace | `trace start` … `trace stop out.json` | `page.context().tracing` or CDP `Tracing` | Performance panel |
| CPU throttle | — | CDP `Emulation.setCPUThrottlingRate { rate: 4 }` | Performance › CPU 4× slowdown |
| Network throttle | — | CDP `Network.emulateNetworkConditions` | Network › Slow 4G |
| Accessibility tree | `snapshot` | `await page.locator("body").ariaSnapshot()` | Accessibility pane |

Wrap each probe in an IIFE, so a second run does not hit "already declared". Return a string (`JSON.stringify`) from probes that build objects: some runners drop non-serializable values.

Before any timing probe, check `document.visibilityState === "visible"`: a hidden or background tab runs no animation frames.
