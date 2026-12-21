# Hugeicons Setup and Frameworks

Pro package auth, bundler and shadcn config, the non-React renderers, the web font, and the MCP server.

Versions at snapshot 2026-12-21: `@hugeicons/react` 1.1.11, `@hugeicons/core-free-icons` and `@hugeicons-pro/core-*` 4.5.1, `@hugeicons/vue` 1.0.9, `@hugeicons/svelte` 1.1.6 (Svelte 5), `@hugeicons/solid-js` 1.0.1, `@hugeicons/angular` 1.0.14 (Angular 17.1–22), `@hugeicons/react-native` 1.0.18, Flutter `hugeicons` 4.5.0, `@hugeicons/mcp-server` 0.4.2, `@hugeicons/migrate` 0.1.4.

## Pro Packages

Eleven Pro packages, one per style. Each one uses the same export names:

| Family | Packages |
| --- | --- |
| Stroke | `@hugeicons-pro/core-stroke-rounded`, `core-stroke-sharp`, `core-stroke-standard` |
| Solid | `@hugeicons-pro/core-solid-rounded`, `core-solid-sharp`, `core-solid-standard` |
| Bulk | `@hugeicons-pro/core-bulk-rounded`, `core-bulk-standard` |
| Duotone | `@hugeicons-pro/core-duotone-rounded`, `core-duotone-standard` |
| Twotone | `@hugeicons-pro/core-twotone-rounded` |

`core-stroke-rounded` is the same style as the free package, so most projects do not need it. Each package is about 36 MB to download. Install only the styles you use.

```bash
bun add @hugeicons/react @hugeicons-pro/core-solid-rounded
```

### Registry auth

Pro packages come from the private registry `https://npm.hugeicons.com/`. The token is the Universal License Key from the Tokens tab of the Hugeicons account. Keep it in the `HUGEICONS_LICENSE_KEY` environment variable. Never write the key itself into a project file.

First check whether the machine is already set up. This prints a version when it is:

```bash
bun pm view @hugeicons-pro/core-solid-rounded version
```

If not, put these two lines in an `.npmrc`. They contain no secret, only the variable name:

```ini
@hugeicons-pro:registry=https://npm.hugeicons.com/
//npm.hugeicons.com/:_authToken=${HUGEICONS_LICENSE_KEY}
```

| Package manager | Project `.npmrc` | User `~/.npmrc` |
| --- | --- | --- |
| Bun 1.4 | works | works |
| npm 12 | works | works |
| pnpm 12 | registry line only, token ignored | works |
| Yarn 2+ | not read | not read |

- Add the project `.npmrc` even when the user file exists, so that teammates, CI, and hosting can install.
- pnpm does not expand environment variables in project-level credentials. It prints `Ignored project-level auth setting` and fails with a 401. Put the token line in `~/.npmrc` on each machine, and write that file in a CI step before `pnpm install`.
- Yarn 2+ uses `.yarnrc.yml`:

  ```yaml
  npmScopes:
    hugeicons-pro:
      npmAlwaysAuth: true
      npmAuthToken: "${HUGEICONS_LICENSE_KEY}"
      npmRegistryServer: "https://npm.hugeicons.com/"
  ```

- Bun can use `bunfig.toml` instead of `.npmrc`:

  ```toml
  [install.scopes]
  "@hugeicons-pro" = { token = "$HUGEICONS_LICENSE_KEY", url = "https://npm.hugeicons.com/" }
  ```

- CI and hosting: add `HUGEICONS_LICENSE_KEY` as a secret that is available during the install step. In Docker, pass it as a build secret, not as `ARG` or `ENV`.

If you find a literal license key in `bunfig.toml`, `.npmrc`, or `.yarnrc.yml`, replace it with the variable reference and tell the user that the key is in git history and should be rotated.

### Install errors

| Error | Cause and fix |
| --- | --- |
| `401`, `A valid Hugeicons Pro license key is required` | The variable is not set in this process, the token line is missing, or the plan expired. A new environment variable is only visible to programs started after it was set. |
| `404` from `registry.npmjs.org` for `@hugeicons-pro/*` | The registry line is missing, so the package manager asked the public registry. |
| `Cannot find module '@hugeicons-pro/core-*' or its corresponding type declarations` | Set `"moduleResolution": "bundler"` (or `node16` / `nodenext`) in `tsconfig.json`. |

### Using Pro styles

Mixing styles in one file needs import aliases, because the names collide:

```tsx
import { Home01Icon } from "@hugeicons-pro/core-stroke-rounded";
import { Home01Icon as Home01SolidIcon } from "@hugeicons-pro/core-solid-rounded";

<HugeiconsIcon icon={Home01Icon} altIcon={Home01SolidIcon} showAlt={isActive} className="size-5" />;
```

Multicolor styles (bulk, duotone, twotone) use `primaryColor` and `secondaryColor`. Do not pass `strokeWidth` to solid, bulk, duotone, or twotone icons.

```tsx
import { Notification03Icon } from "@hugeicons-pro/core-duotone-rounded";

<HugeiconsIcon icon={Notification03Icon} primaryColor="var(--color-primary)" secondaryColor="var(--color-primary)" className="size-6" />;
```

## Next.js

Next.js can compile barrel packages faster when you list them in `optimizePackageImports`. Add every Pro package the app imports:

```ts
// next.config.ts
const nextConfig = {
  experimental: {
    optimizePackageImports: ["@hugeicons-pro/core-stroke-rounded", "@hugeicons-pro/core-solid-rounded"],
  },
};
export default nextConfig;
```

`HugeiconsIcon` has no hooks or browser APIs, so it renders in Server Components.

## shadcn

Set `"iconLibrary": "hugeicons"` in `components.json`. The shadcn CLI then writes Hugeicons imports into the components it adds. Some shadcn styles mark icons inside buttons with `data-icon="inline-start"` or `data-icon="inline-end"` for spacing; keep that attribute when you edit those components, because `HugeiconsIcon` forwards it to the SVG.

## Vue

```vue
<script setup lang="ts">
import { HugeiconsIcon } from "@hugeicons/vue";
import { Search01Icon } from "@hugeicons/core-free-icons";
</script>

<template>
  <HugeiconsIcon :icon="Search01Icon" :size="20" :stroke-width="2" class="size-5" aria-hidden="true" />
</template>
```

Props use kebab case in templates: `alt-icon`, `show-alt`, `stroke-width`, `absolute-stroke-width`. Supports Vue 2.6+ and 3.

## Svelte

```svelte
<script lang="ts">
  import { HugeiconsIcon } from "@hugeicons/svelte";
  import { Search01Icon } from "@hugeicons/core-free-icons";
</script>

<HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={2} class="size-5" aria-hidden="true" />
```

`@hugeicons/svelte` 1.x needs Svelte 5. Use `class`; the `className` prop still works but is deprecated in the component source (the README still shows `className`).

## SolidJS

The package is `@hugeicons/solid-js`, not `@hugeicons/solid`. "Solid" in `@hugeicons-pro/core-solid-*` is an icon style.

```tsx
import { HugeiconsIcon } from "@hugeicons/solid-js";
import { Search01Icon } from "@hugeicons/core-free-icons";

<HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={2} class="size-5" aria-hidden="true" />;
```

## Angular

```ts
import { Component } from "@angular/core";
import { HugeiconsIconComponent } from "@hugeicons/angular";
import { Search01Icon } from "@hugeicons/core-free-icons";

@Component({
  selector: "app-search-icon",
  standalone: true,
  imports: [HugeiconsIconComponent],
  template: `<hugeicons-icon [icon]="Search01Icon" [size]="20" [strokeWidth]="2" aria-hidden="true" />`,
})
export class SearchIconComponent {
  protected readonly Search01Icon = Search01Icon;
}
```

Expose each icon as a component field so the template can bind it. Inputs: `icon`, `altIcon`, `showAlt`, `size`, `color`, `strokeWidth`, `absoluteStrokeWidth`, `primaryColor`, `secondaryColor`, `disableSecondaryOpacity`, `class`.

Use 1.0.13 or later. In 1.0.12, changing the `icon` input froze the browser tab in apps that use `@angular/animations`. Versions before 1.0.12 drew some icons incompletely.

## React Native

```bash
bun add @hugeicons/react-native @hugeicons/core-free-icons react-native-svg
```

```tsx
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Search01Icon } from "@hugeicons/core-free-icons";

<HugeiconsIcon icon={Search01Icon} size={20} color="#111827" strokeWidth={2} />;
```

`react-native-svg` is a required peer dependency. There is no CSS `currentColor` inheritance in React Native, and the default color is black. Pass `color` from the theme. `className` works only with NativeWind. Use 1.0.17 or later: older versions dropped `ellipse`, `polygon`, and `polyline` shapes.

`primaryColor`, `secondaryColor`, and `disableSecondaryOpacity` exist in the React, SolidJS, and Angular renderers. Vue, Svelte, and React Native do not have them.

## Flutter

```bash
flutter pub add hugeicons
```

```dart
import 'package:hugeicons/hugeicons.dart';

HugeIcon(icon: HugeIcons.strokeRoundedSearch01, size: 20)
```

The package includes the icon data. `HugeIcons.*` constants are SVG path data, not `IconData`, so render them with `HugeIcon`, never with Flutter's `Icon`. `color` and `size` fall back to the ambient `IconTheme`. Set `matchTextDirection: true` on arrows and chevrons to mirror them in right-to-left layouts.

## Web Font

For plain HTML or a CMS without a build step. The free font:

```html
<link rel="stylesheet" href="https://use.hugeicons.com/font/icons.css" />
<i class="hgi-stroke hgi-search-01" aria-hidden="true"></i>
```

Do not use `https://cdn.hugeicons.com/font/hgi-stroke-rounded.css`. It is deprecated and frozen on a 2024 build. For Pro styles, create an icon set in the Hugeicons account and use its `https://sets.hugeicons.com/<set-id>.css` link. In component frameworks, prefer the packages: they load only the icons you import.

## MCP Server

Hugeicons hosts a read-only MCP server. It needs no login or API key:

```text
https://mcp.hugeicons.com/mcp
```

Add it to the client as a remote (streamable HTTP) server. In Claude Code:

```bash
claude mcp add --scope user --transport http hugeicons https://mcp.hugeicons.com/mcp
```

For clients that support only local servers:

```json
{
  "mcpServers": {
    "hugeicons": { "command": "bunx", "args": ["@hugeicons/mcp-server"] }
  }
}
```

| Tool | Use |
| --- | --- |
| `search_icons` | Find icons by name or tag. Up to 10 comma-separated terms. `limit` defaults to 8. Returns `component`, the exact JS export name. |
| `get_icon_code` | Install command, import, and usage for one icon, `platform`, and `style`. |
| `list_icons` | Page through all icons, with an optional `category`. Prefer search. |
| `get_platform_usage` | Setup and props for one framework. |
| `get_icon_glyphs`, `get_icon_glyph_by_style` | Web-font characters. An unknown name returns close matches, so this also checks a name. |

- Put every search in one call with `limit: 3`. Leave `include_tags` off, because tags make up most of the response.
- The server returns names and code for Pro styles, but not the icons. Pro packages still need the registry auth above.
- It has no previews. To compare variants, open `https://hugeicons.com/icon/<kebab-name>` or render the candidates in the app.
