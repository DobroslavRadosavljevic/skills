# Build integration

## Find the two outputs

The compiler rewrites calls in source files. A separate step collects the resulting rules into CSS. Follow one component through both steps. Determine whether a dependency ships raw StyleX, compiled JS plus CSS, or source consumed by an app workspace. Avoid compiling the same module twice.

Use the project's package manager and existing version policy. For a fresh unplugin setup with Bun, the basic dependencies are:

```sh
bun add @stylexjs/stylex
bun add -d @stylexjs/unplugin
```

Check peer dependencies and align the StyleX packages. Choose the integration below before adding plugins. Keep working configuration for older releases until an upgrade is requested.

## Vite

For a standard React app, merge this into the existing config. The StyleX transform goes before React for Fast Refresh.

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import stylex from '@stylexjs/unplugin';

export default defineConfig({
  plugins: [
    stylex.vite({
      unstable_moduleResolution: { type: 'commonJS' },
    }),
    react(),
  ],
});
```

Import a real stylesheet from the root entry. The plugin appends generated CSS to an asset. If it emits a separate `stylex.css`, ensure the document loads it. With several CSS assets, inspect the entry manifest and use `cssInjectionTarget` only if rules land in the wrong file. Match existing cascade layers before enabling `useCSSLayers`.

- With a normal HTML entry, check automatic dev injection before adding any manual links.
- With a custom document, inspect the dev HTML. If integration is missing, load `/virtual:stylex.css` and import `virtual:stylex:runtime` from client code guarded by `import.meta.env.DEV`. In production use the built asset URL. Avoid duplicate injection by the framework.
- For React Server Components, follow the [multi-environment example](https://stylexjs.com/docs/learn/installation/vite/vite-rsc). It uses `rsc(), react(), stylex.vite(...)`. Check RSC, SSR and browser outputs separately. If isolated dev environments need shared rules, check support for `devPersistToDisk` and the framework's `devMode` setup.
- For workspace source, confirm Vite actually transforms the resolved path. For raw StyleX in a dependency under node_modules, consider `externalPackages: ['@acme/ui']`. If a library already publishes extracted CSS, load its documented stylesheet.

See [Vite](https://stylexjs.com/docs/learn/installation/vite), [React](https://stylexjs.com/docs/learn/installation/vite/vite-react) and [unplugin options](https://stylexjs.com/docs/api/configuration/unplugin).

## Next.js with Babel and PostCSS

Use the runtime plus `@stylexjs/babel-plugin` and `@stylexjs/postcss-plugin` as development tooling. Check Next version, bundler and existing transforms first. Meta documents this path for Webpack and Turbopack from Next 16.0.3. Check older combinations separately. A custom Babel config can change other compiler behavior.

For a CommonJS config, preserve the Next preset and existing plugins. Adapt filenames and exports for ESM projects.

```js
// babel.config.js
module.exports = {
  presets: ['next/babel'],
  plugins: [['@stylexjs/babel-plugin', {
    dev: process.env.NODE_ENV !== 'production',
    runtimeInjection: false,
    treeshakeCompensation: true,
    unstable_moduleResolution: { type: 'commonJS' },
  }]],
};
```

```js
// postcss.config.js
const babel = require('./babel.config.js');
module.exports = {
  plugins: {
    '@stylexjs/postcss-plugin': {
      include: ['{app,pages,components,src}/**/*.{js,jsx,ts,tsx}'],
      babelConfig: {
        babelrc: false,
        parserOpts: { plugins: ['typescript', 'jsx'] },
        plugins: babel.plugins,
      },
    },
  },
};
```

Adjust globs to cover actual sources, including shared UI and tokens. Share the StyleX plugin settings between passes. In an existing app, avoid copying unrelated transforms into the extraction pass. Mirror source aliases in the StyleX configuration. Import global CSS once at the app root and place `@stylex;` where the generated rules belong. Verify that the directive is replaced in built CSS. Restart after config edits.

See [Next.js](https://stylexjs.com/docs/learn/installation/nextjs), [PostCSS](https://stylexjs.com/docs/api/configuration/postcss-plugin) and [Babel](https://stylexjs.com/docs/api/configuration/babel-plugin).

## Other pipelines

| Pipeline | What to check |
| --- | --- |
| [Webpack](https://stylexjs.com/docs/learn/installation/webpack) or [Rspack](https://stylexjs.com/docs/learn/installation/rspack) | Use the matching unplugin adapter, `stylex.webpack(...)` or `stylex.rspack(...)`. Keep CSS extraction enabled and confirm the page loads the output. |
| [esbuild](https://stylexjs.com/docs/learn/installation/esbuild) | Use `stylex.esbuild(...)`, bundling, a root CSS import and `metafile: true` so the plugin locates the CSS. |
| [Bun](https://stylexjs.com/docs/learn/installation/bun) | For Bun.build use the esbuild adapter and metafile. For Bun's dev server use `plugins = ["@stylexjs/unplugin/bun"]` under `[serve.static]` in bunfig.toml. Running Vite with Bun still uses Vite configuration. |
| [CLI](https://stylexjs.com/docs/learn/installation/cli) | For precompilation, configure input and a separate output directory. Feed the compiled files to the next build step and ensure it handles inserted CSS imports. Check watch and clean builds. |
