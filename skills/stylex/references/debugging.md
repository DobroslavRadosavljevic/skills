# Troubleshooting

## Trace one failing declaration

Pick one reproducible route, element, state and expected property. Compare a working declaration in the same build. Start at the first missing step below. Avoid changing plugins, selectors and theme definitions together.

| Evidence | Likely cause and next check |
| --- | --- |
| A runtime error mentions uncompiled StyleX or atoms | Inspect transformed JS for the failing source. Check extension filters, import sources, aliases and plugin order. A test runner, component preview or workspace dependency can bypass the app compiler. |
| The compiler rejects a non-static value | Reduce the declaration to a literal. Restore one dependency at a time. Move general JS computation to render, use a local static value or import a named token. Keep arbitrary function calls and object spreads out of the style map. |
| No class reaches the DOM | Check the selected variant, forwarding through wrappers, spread order, conditional values and whether the renderer needs class or className. A constant-only or reset-only style may legitimately emit no class. |
| Class present, no matching rule in built assets | Check that the component is in the build graph. Inspect PostCSS include patterns, dependency transforms and server-only modules. Ensure styles are collected before optimization removes token modules. |
| Rule in output, absent from the browser | Inspect the route's actual stylesheet URLs and responses. Check CSS splitting, entry imports, asset selection and the production manifest. A leftover @stylex directive indicates an incomplete PostCSS pass. |
| Rule present but crossed out | Compare computed styles, external CSS, inline declarations, layer order, shorthand conflicts and active queries. Normal unlayered CSS outranks normal layered CSS. Trace StyleX argument order before changing specificity. |
| Correct class, wrong dynamic width | Inspect the inline custom property and its unit. Check for an overwritten style prop, a filtered attribute, invalid numbers or a browser policy blocking inline styles. Avoid weakening site policy to fix this. |
| Theme works locally but fails in a package | Check generated custom property names, token resolution and inherited scope. Confirm that the default variable rules and selected theme rules both load. |
| Breakpoint appears as an unresolved variable in final CSS | Collect the defining .stylex module and the consuming component in the same extraction pass. In a custom Babel pipeline, aggregate metadata from both before processing rules. Check the final media query, not just per-file output. |
| First paint is unstyled or changes on hydration | Inspect server HTML and initial CSS before client JS executes. Compare server and client theme decisions, compiler settings and asset lists. Keep server-only component rules in the stylesheet used by that page. |
| Styles disappear only on hot reload | Check the dev virtual stylesheet and update runtime, then compare a clean production build. Check whether separate dev environments share collected rules. |

## Prove the fix

- For compilation, run the actual target build. Search emitted CSS for an expected declaration and its condition. Hashed class names can change across builds.
- For composition, render the base, a conflicting variant and the caller override. Check the computed property and keyboard behavior. For dynamic styles, change the input without remounting.
- For themes, test sibling scopes, nested overrides and a return to defaults. For responsive layout, resize the actual query container or viewport.
- For regressions, use the smallest test that fails for the original symptom. A mocked props helper cannot prove CSS extraction. If a browser is unavailable, state which emitted rules were checked and what remains unverified.
- If the project already uses [StyleX ESLint rules](https://stylexjs.com/docs/api/configuration/eslint-plugin), run its configured checks. Use valid-styles, valid-shorthands, no-conflicting-props and enforce-extension diagnostics as leads. Check the installed rule set before changing configuration.

See [compiler settings](https://stylexjs.com/docs/api/configuration/babel-plugin) and [bundler settings](https://stylexjs.com/docs/api/configuration/unplugin).
