# Component authoring

## Compose once at the DOM boundary

Keep the style definitions outside render. Let components pass compiled StyleX values down to the element. In React, spread the entire result of `stylex.props` once. Here callers can adjust spacing and color. The disabled opacity remains under the component's control.

```tsx
import * as stylex from '@stylexjs/stylex';
import type { StyleXStyles } from '@stylexjs/stylex';

const styles = stylex.create({
  root: { paddingInline: 12, paddingBlock: 8, borderRadius: 6 },
  primary: { backgroundColor: '#164dc3', color: 'white' },
  quiet: { backgroundColor: 'transparent', color: '#164dc3' },
  disabled: { opacity: 0.55 },
});

type Props = {
  label: string;
  tone: 'primary' | 'quiet';
  disabled?: boolean;
  onClick: () => void;
  xstyle?: StyleXStyles<{ paddingInline?: number; color?: string }>;
};

export function Action({ label, tone, disabled, onClick, xstyle }: Props) {
  return (
    <button type="button" disabled={disabled} onClick={onClick}
      {...stylex.props(styles.root, styles[tone], xstyle, disabled && styles.disabled)}>
      {label}
    </button>
  );
}
```

- The default `application-order` gives the later conflicting style precedence. Check `styleResolution` before relying on shorthand overrides. Under `property-specificity`, a more specific longhand can win. Prefer consistent logical properties such as `paddingInlineStart`.
- Arrays, false, null and undefined can be passed as style arguments. Use a boolean condition rather than a count that could evaluate to zero. A null **property** inside a later style removes an earlier declaration, e.g. `{ paddingInline: null }`. Inheritance or other CSS may still supply a value.
- Use `StyleXStyles` for open composition, a property map for an allowlist, or `StyleXStylesWithout<{ position: unknown }>` to exclude a known property. Include relevant shorthands and longhands in restrictions. Type checking cannot enforce unknown keys at runtime.
- Avoid spreading compiled styles into new objects. To style several slots, accept separate values for root and label and resolve each at its own element. Keep raw DOM props from overwriting generated attributes.
- Where the renderer expects `class` and a serialized style string, use `stylex.attrs`. Verify that the framework compiles the source in question. JSX `sx` shorthand depends on compiler settings and host element support. Explicit props are useful at component boundaries.

## Continuous values

Use an arrow function inside the style map. Compute and validate values at the call site. Pass explicit units for percentages and transforms.

```tsx
import * as stylex from '@stylexjs/stylex';

const styles = stylex.create({
  fill: (width: string) => ({ width, height: 4, backgroundColor: 'currentColor' }),
});

export function MeterFill({ percent }: { percent: number }) {
  const value = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
  return <div aria-hidden="true" {...stylex.props(styles.fill(value + '%'))} />;
}
```

The changing value travels in an inline CSS variable. Check that the generated class stays stable while the inline value changes. Keep progress semantics on the owning control. For a finite set such as three sizes, select a static style instead.

## Migrate incrementally

1. Record the current states, breakpoint behavior, theme, direction and consumer overrides. Identify classes used as test hooks or by external scripts.
2. Move declarations into a base style and named variants. Replace descendant selectors with styles on the owned elements. Preserve global resets, external selectors and font declarations where the app already owns them.
3. At a public boundary that must still support legacy `className` or `style`, explicitly combine the generated class with the external class and preserve generated inline variables. Establish precedence for the legacy style object. Class string order alone cannot settle external CSS conflicts.
4. Compare computed values in the same viewport and state. Remove old rules only after checking remaining consumers.

If the app uses [atoms](https://stylexjs.com/docs/api/javascript/atoms), keep the Babel transform active. Static access such as `x.display.flex` and single-value calls such as `x.color(color)` compose with other StyleX values. Uncompiled access throws.

Sources include [defining styles](https://stylexjs.com/docs/learn/styling-ui/defining-styles), [applying styles](https://stylexjs.com/docs/learn/styling-ui/using-styles), [static types](https://stylexjs.com/docs/learn/static-types) and [attrs](https://stylexjs.com/docs/api/javascript/attrs).
