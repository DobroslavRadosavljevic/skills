# States and motion

## Place each condition on the property it changes

Give every conditional value a `default`. Use `default: null` for no base declaration. A pseudo-element such as `::placeholder` owns its own block. Pseudo-classes and queries belong inside the value. Keep related conditions together so a later style replacing that property does not discard state behavior.

```tsx
import * as stylex from '@stylexjs/stylex';

const enter = stylex.keyframes({
  from: { opacity: 0 },
  to: { opacity: 1 },
});

const styles = stylex.create({
  link: {
    display: 'inline-flex',
    gap: { default: 4, '@media (min-width: 48rem)': 8 },
    color: { default: '#164dc3', ':hover': '#102e78' },
    outlineOffset: { default: null, ':focus-visible': 4 },
    animationName: {
      default: 'none',
      '@media (prefers-reduced-motion: no-preference)': enter,
    },
    animationDuration: '160ms',
  },
  hint: {
    opacity: {
      default: 0.75,
      [stylex.when.ancestor(':focus-visible')]: 1,
    },
  },
});

export function Notice() {
  return (
    <a href="/news" {...stylex.props(styles.link, stylex.defaultMarker())}>
      News <span {...stylex.props(styles.hint)}>Updated</span>
    </a>
  );
}
```

Check keyboard focus, pointer hover, the breakpoint on both sides, and reduced motion. A visible focus ring should survive any reset. Keep meaningful content accessible without hover or animation.

## Choose a condition

- Use `@media` for viewport and user settings. For a component that adapts to its parent, establish a query container on an ancestor, e.g. `containerType: 'inline-size'`. Use `'@container (min-width: 32rem)'` on a child's property. Inspect the nearest eligible container.
- For a list of supported values, put the preferred value first in `stylex.firstThatWorks('100dvh', '100vh')`. Use `@supports` when feature detection changes more than a fallback value.
- For a relationship, mark the observed DOM element. Put the `stylex.when` key on the reacting element. Use a distinct `defineMarker` for ambiguous nested targets. Verify the real DOM relationship after wrappers and portals. Check browser support for `:has()` with descendant, anySibling and siblingAfter.
- Prefer existing semantic attributes or component state for selection and expansion. A visual selector alone cannot provide keyboard behavior or ARIA state.
- Use `stylex.keyframes` for a named animation. For browser view transitions, `stylex.viewTransitionClass` describes group, imagePair, old and new styles. The host still needs to start the transition. For anchor placement, `stylex.positionTry` supplies fallbacks to `positionTryFallbacks`. Verify browser support and ordinary layout without the feature.

See [relationships](https://stylexjs.com/docs/api/javascript/when), [fallback values](https://stylexjs.com/docs/api/javascript/firstThatWorks), [keyframes](https://stylexjs.com/docs/api/javascript/keyframes) and [view transitions](https://stylexjs.com/docs/api/javascript/viewTransitionClass).
