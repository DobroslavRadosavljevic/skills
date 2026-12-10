# Motion recipes

How each kind of measured motion maps to common animation tools. Use the project's own tool and motion tokens first. Read the tool's current docs before you write a recipe: these notes are the map, the docs are the API.

| Measured motion | CSS / WAAPI | Motion (`motion/react`) | GSAP |
| --- | --- | --- | --- |
| A tween with a known curve | `transition: transform 300ms cubic-bezier(x1, y1, x2, y2)` or `el.animate(frames, { duration, easing })` | `transition={{ duration, ease: [x1, y1, x2, y2] }}` | `gsap.to(el, { duration, ease: CustomEase.create(…) })` |
| A spring | `linear()` easing sampled from the spring (approximate; no velocity on reverse) | `transition={{ type: "spring", visualDuration, bounce }}` | an elastic or custom ease (approximate) |
| Enter and exit | `@starting-style` plus `transition-behavior: allow-discrete`, or classes | `initial`, `animate`, `exit` inside `AnimatePresence` | timeline on mount and before unmount |
| A box moves or resizes on layout change | FLIP by hand (measure, invert with transform, play) | `layout` on the element (and on children that must not stretch) | the Flip plugin |
| An element becomes another (card → dialog) | View Transitions (`view-transition-name` on both) | the same `layoutId` on both | the Flip plugin across containers |
| Per-frame values (drag, morph progress) | a JS value written to a registered `@property` or to `transform` | `useMotionValue` + `useTransform` | `gsap.quickSetter` / `quickTo` |
| A stagger | `animation-delay: calc(var(--i) * 40ms)` | `delay: stagger(0.04)` or `staggerChildren` | `stagger: 0.04` |
| Scroll-linked | `animation-timeline: scroll()` / `view()` | `useScroll` + `useTransform` | ScrollTrigger with `scrub` |

Native apps: SwiftUI `.spring(duration:bounce:)` and `matchedGeometryEffect`; Jetpack Compose `spring(dampingRatio, stiffness)` and shared elements; React Native Reanimated `withSpring` / `withTiming` and layout animations.

## Shared elements (card into dialog and back)

- Give every part that is in both places its own shared id (the surface, the live item, the title). Each part flies from where it sits; nothing is drawn twice.
- Keep both ends of a shared part the same size (size it to its content), or the tool scales it and its text stretches.
- Turn off the default crossfade on the moving box when it must stay opaque (Motion: `layoutCrossfade={false}`); a crossfade makes it see-through mid-flight.
- Never fade a parent of a shared part: the fade takes the part with it.
- The tool hides the old member and flies the new lead. If the old one must stay pressable, override the hiding and hide it with opacity instead.
- A dialog in the top layer (modal `<dialog>`, popover) is above everything on the page. To fly home above its backdrop, draw the destination inside the dialog's layer at the origin's recorded place.
- Share ids only when the origin is on screen and at rest (opened by a press). A deep link or a cold load mounts the origin late, and the late one takes the lead.

## Smoothness

- Animate transform and opacity. Name any other property (clip-path, width, filter) and why.
- Keep the first frame light: the clock starts when the motion starts, so heavy mounting in that frame shows as a jump. Mount heavy parts a frame later when they are hidden at first anyway.
- Never read layout and write styles in the same frame.
- Measure on a production build with a 4× CPU throttle; a dev server is too slow to judge.
- Respect `prefers-reduced-motion`: say what the reduced version does (a fade, an instant change).
