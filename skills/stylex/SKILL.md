---
name: stylex
description: Set up, write, review, migrate or debug Meta StyleX (@stylexjs/stylex). Use for StyleX build plugins, stylex.create and props, typed component variants, design tokens, themes, responsive states, or missing generated CSS in development, SSR and production.
---

# StyleX

Start with the user's symptom or requested behavior. For an existing app, inspect the nearest manifest, lockfile, build config, CSS entry and one working component. Identify which package compiles each file and which page loads the resulting CSS. A successful TypeScript check alone cannot establish either.

## Choose a reference

- [Build integration](references/build.md) for Vite, SSR, React Server Components, Next.js, Babel, PostCSS, Webpack, Rspack, Bun, esbuild and precompilation.
- [Component authoring](references/components.md) for composition, typed overrides, variants, dynamic values, non-React markup and migration from classes or inline styles.
- [Tokens and themes](references/themes.md) for shared constants, runtime variables, dark mode, partial themes and package boundaries.
- [States and motion](references/conditions.md) for responsive styles, pseudo-elements, relationships, browser fallbacks and animation.
- [Troubleshooting](references/debugging.md) for compiler failures, missing CSS, cascade conflicts, SSR differences and production verification.

Read the relevant sections only. Examples target the 0.19 line. Match installed versions and verify newer options against the [API reference](https://stylexjs.com/docs/api) and installed package exports. For version disagreements, reproduce with the project's compiler before changing dependencies.

## Make the styling decision

1. Keep fixed declarations in a module-level `stylex.create`. Use local literals or supported StyleX imports so the compiler can evaluate them.
2. Select a finite variant at render time. Put browser state and layout conditions on the affected property. Reserve a dynamic arrow function for an actual runtime value such as a measured width.
3. Share a build-time value with `defineConsts`. Use `defineVars` when a subtree needs to change it. Keep component-specific values local.
4. Compose StyleX values at the element that owns the DOM attributes. Preserve both the class and inline style. Establish which caller overrides are allowed before choosing argument order.
5. Keep existing public props, accessibility behavior and build tooling unless the request changes them. Convert the smallest complete component or route. Leave unrelated CSS in place.

## Verify the result

Run the project's relevant checks and production build when changing code. Exercise the affected state, including a conflicting override or a second runtime value where relevant. Check the rendered element, loaded CSS rule and computed value. For server rendering, check the first paint and again after hydration. Report what actually ran and any unverified environment.

Official starting points include [Thinking in StyleX](https://stylexjs.com/docs/learn/thinking-in-stylex) and [Meta's agent guides](https://stylexjs.com/docs/llm-resources).
