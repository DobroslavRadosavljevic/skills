# Tokens and themes

## Choose the value's lifetime

| Need | Use |
| --- | --- |
| Fixed value used by one component | Local literal or locally resolvable constant |
| Shared query or fixed scale | `defineConsts` inlines values at build time |
| Inherited color, density or brand | `defineVars` generates CSS custom properties with defaults |
| Named override for a subtree | `createTheme` applied to the subtree root |
| Individual measured value | A dynamic style on the relevant element |

## Define a contract

Enable module resolution in the compiler. For normal JS modules, Meta shows `unstable_moduleResolution: { type: 'commonJS' }`. Use named exports from a dedicated `.stylex.ts` or `.stylex.js` file. Keep ordinary exports and theme implementations elsewhere. Import the group directly, preserving the `.stylex` suffix. Avoid barrel re-exports and destructuring when the compiler needs to resolve a group.

```ts
// tokens.stylex.ts
import * as stylex from '@stylexjs/stylex';

export const queries = stylex.defineConsts({
  wide: '@media (min-width: 48rem)',
});

export const surface = stylex.defineVars({
  paper: '#ffffff',
  ink: '#172035',
});
```

```tsx
// Panel.tsx
import * as stylex from '@stylexjs/stylex';
import { queries, surface } from './tokens.stylex';

const night = stylex.createTheme(surface, {
  paper: '#101624',
  ink: '#eef3ff',
});

const styles = stylex.create({
  panel: {
    backgroundColor: surface.paper,
    color: surface.ink,
    paddingInline: { default: 12, [queries.wide]: 24 },
  },
});

export function Panel({ dark, title }: { dark: boolean; title: string }) {
  return <section {...stylex.props(styles.panel, dark && night)}>{title}</section>;
}
```

Check light and dark values on the same element. Follow the generated variable to the nearest themed ancestor. A dialog rendered in a portal outside that DOM subtree needs a theme at its actual mount point.

## Design for independent changes

- Two themes for the same group do not accumulate. Unspecified entries revert to group defaults. Combine locally resolvable override objects before calling `createTheme` when a combined theme is needed. An empty override object resets the group.
- Split independently changing axes such as palette and density into separate groups. Apply both theme values in one props call. Avoid duplicating entire component style maps.
- For automatic dark mode, put `default` and `'@media (prefers-color-scheme: dark)'` on each relevant variable value. For explicit user choice, apply the selected theme at the root. Test system, explicit light and explicit dark separately. Align the initial server markup with the app's saved preference strategy.
- Use explicit units in variable values. For registered CSS properties, check the installed `stylex.types` helpers and resulting inheritance before relying on animation or interpolation.
- Across packages, ensure producer and consumer resolve the same token module identity. Check aliases, published exports, file extensions and extraction globs. Compare actual variable names in generated CSS before assuming a theme was dropped.

See [constants](https://stylexjs.com/docs/api/javascript/defineConsts), [variables](https://stylexjs.com/docs/learn/theming/defining-variables), [theme merging](https://stylexjs.com/docs/learn/recipes/merge-themes), [resetting](https://stylexjs.com/docs/learn/recipes/reset-themes) and [light and dark themes](https://stylexjs.com/docs/learn/recipes/light-dark-themes).
