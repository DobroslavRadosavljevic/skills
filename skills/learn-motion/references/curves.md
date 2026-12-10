# Curves

Turn samples (time, value) into a clock and a curve you can write down.

## Normalize

For one property of one part: take the first and last sampled values (`from`, `to`) and the first and last frames that move (`start`, `end`). Then per sample:

- progress `p = (value − from) / (to − from)`
- time `t = (ms − start) / (end − start)`

Duration is `end − start`, rounded to a sensible number (380ms, not 377ms). Check the first moving frame: a long frame at the start shows as a jump in `p`, not a different curve.

## Tween or spring

- **Tween (cubic-bezier):** `p` reaches exactly 1 and stops, no overshoot, the same shape at any distance. CSS transitions and most WAAPI are tweens; their curve is in the logged `easing`.
- **Spring:** `p` may pass 1 and settle back, the end tails off slowly, and a reverse mid-flight keeps the speed. Motion and GSAP springs, `react-spring`, iOS and Android system motion.

## Fit a cubic-bezier

Try the named curves first (`ease`, `ease-out`, `ease-in-out`, the project's easing tokens), then fit four numbers by least squares against the samples:

```python
# samples: list of (t, p) in 0..1
from math import fabs
def bez(t, x1, y1, x2, y2):
    # solve x(s) = t, return y(s)
    lo, hi = 0.0, 1.0
    for _ in range(40):
        s = (lo + hi) / 2
        x = 3 * (1 - s) ** 2 * s * x1 + 3 * (1 - s) * s ** 2 * x2 + s ** 3
        lo, hi = (s, hi) if x < t else (lo, s)
    s = (lo + hi) / 2
    return 3 * (1 - s) ** 2 * s * y1 + 3 * (1 - s) * s ** 2 * y2 + s ** 3
def err(c): return sum((bez(t, *c) - p) ** 2 for t, p in samples)
best = min(((x1 / 20, y1 / 20, x2 / 20, y2 / 20) for x1 in range(21) for y1 in range(-4, 31)
            for x2 in range(21) for y2 in range(-4, 31)), key=err)  # coarse grid, then refine
```

Refine around the best point with a finer grid. Report the fit error: under 0.02 per sample is a match.

## Fit a spring

Motion's spring takes `visualDuration` (time to look settled) and `bounce` (0 none, 0.2 soft, 0.4 playful). Read the overshoot: no overshoot is `bounce: 0`; a peak of 1.05 is about 0.15. Read `visualDuration` as the time `p` first gets within 2% of 1. Check by running Motion's spring with those values (`spring({ keyframes: [0, 1], visualDuration, bounce })` from `motion`) and comparing. For a stiffness / damping / mass spring (react-spring, SwiftUI, Compose, Reanimated), fit those three against the samples the same way as the bezier grid: simulate, compare, refine.

## Staggers and delays

Delays live per part: record each part's first moving frame against the trigger frame. A list that starts each item a fixed step later is a stagger (a fixed step in ms; growing steps mean an eased stagger).
