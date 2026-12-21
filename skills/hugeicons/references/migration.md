# Migrating to Hugeicons

Use this when a repo moves from Lucide, Heroicons, Tabler, Phosphor, Feather, or Font Awesome to Hugeicons, when it still uses an old Hugeicons package, or when an upgrade breaks icon imports.

## Plan

1. Find every icon import and count them. `rg -n "from ['\"](lucide-react|@heroicons/react|@tabler/icons-react|@phosphor-icons/react|react-feather)" --glob '*.{ts,tsx}'`
2. Decide the free or Pro set, the stroke width (Lucide uses 2; Hugeicons free icons default to 1.5), and the size convention.
3. Run the official tool in dry-run mode first, then review the diff.
4. Fix the leftovers by hand, typecheck, and compare the screens that changed.
5. Remove the old icon package.

## `@hugeicons/migrate`

Version 0.1.4. Run it from the project root, or pass `--root <path>`.

```bash
bunx @hugeicons/migrate scan
```

```bash
bunx @hugeicons/migrate plan --style stroke
```

```bash
bunx @hugeicons/migrate apply --dry-run --html-report
```

```bash
bunx @hugeicons/migrate -y apply --write --backup
```

- `scan` lists detected icon libraries and usage counts. `plan` shows the mappings and the number of files that change.
- `apply` writes only with `--write`. Commit first: in a test it did not stop on uncommitted files.
- `--backup` is off by default. It creates a `hugeicons-migrate-backup-*` folder in the project. Delete that folder when you are done.
- To undo, run `bunx @hugeicons/migrate -y revert -b <backup-folder>`. Without `-y`, `revert` waits for input and hangs in a script.
- `apply --write` runs `npm install @hugeicons/core-free-icons` itself. In a project that uses another package manager, remove the `package-lock.json` it creates. Install the renderer yourself: `bun add @hugeicons/react @hugeicons/core-free-icons`.
- `--style` is `stroke` (default), `solid`, `duotone`, or `auto`. There is no `free` or `pro` value. Solid and duotone need Pro.
- `--strict` fails on unmapped or ambiguous icons. Global `--report` sets the format: `text`, `json`, or `md`.

It detects Lucide, Font Awesome, Heroicons, Feather, Tabler, and Phosphor. Review every mapping, including the ones it reports as exact. In a test it mapped `Heading1` to `Heading01Icon`, which is a plain "H" without the number, and `Clock1` to `Clock01Icon`, which does not show one o'clock (`ClockHourOneIcon` does).

## Manual Lucide Mapping

Lucide renders components (`<Search className="size-4" />`). Hugeicons renders data through one component:

```tsx
// Before
import { Search } from "lucide-react";
<Search className="size-4" />;

// After
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon } from "@hugeicons/core-free-icons";
<HugeiconsIcon icon={Search01Icon} className="size-4" strokeWidth={2} />;
```

`@hugeicons/core-free-icons` also exports about 2,000 Lucide-style aliases (`Search`, `X`, `Check`, `ChevronDown`, `Trash2`, `Settings`, `Home`, `House`, ...). Each one points at a Hugeicons icon:

| Lucide name | Hugeicons export |
| --- | --- |
| `X` | `Cancel01Icon` |
| `Check` | `Tick01Icon` |
| `ChevronDown` | `ArrowDown01Icon` |
| `ChevronRight`, `ArrowRight` | `ArrowRight01Icon` |
| `Search` | `Search01Icon` |
| `Plus` | `Add01Icon` |
| `Trash` / `Trash2` | `Delete01Icon` / `Delete02Icon` |
| `Pencil` | `PencilIcon` |
| `Settings` | `Settings01Icon` |
| `Home`, `House` | `Home01Icon` |
| `Menu` | `Menu01Icon` |
| `User` | `UserIcon` |
| `Info` | `InformationCircleIcon` |
| `AlertCircle` | `AlertCircleIcon` |
| `ExternalLink` | `ArrowUpRight01Icon` |
| `Copy` | `Copy01Icon` |
| `Eye` / `EyeOff` | `ViewIcon` / `ViewOffIcon` |
| `MoreHorizontal` | `MoreHorizontalIcon` |
| `LogOut` | `Logout01Icon` |
| `Calendar` | `Calendar01Icon` |
| `Mail` | `Mail01Icon` |
| `Sun` / `Moon` | `Sun01Icon` / `MoonIcon` |

The aliases are data, not components, so `<Search />` still fails. You must still wrap them in `HugeiconsIcon`. Write the canonical `*Icon` names in finished code, because they match the docs, the MCP search results, and the Pro packages. Not every Lucide name has an alias (for example `Loader2`); search for those.

Since 4.3 there are also real icons with Lucide-style names, such as `TrashIcon`, `XIcon`, and `MenuIcon`. They are not the same drawings as the aliases without the suffix: `Trash` is `Delete01Icon`, but `TrashIcon` is a separate icon. Pick one family and use it everywhere.

Find what an alias points to:

```bash
rg -o "[A-Za-z0-9]+ as Trash2\b" node_modules/@hugeicons/core-free-icons/dist/types/index.d.ts
```

The package also exports `<Name>FreeIcons` aliases (`AbacusFreeIcons`). Do not use them in app code.

## Visual Differences

- Lucide draws on a 24×24 grid with a 2px stroke. To keep the same visual weight, pass `strokeWidth={2}` (or set it once in a wrapper).
- Spinners: Lucide's `Loader2` + `animate-spin` maps to `Loading03Icon` + `animate-spin`. Check that the chosen icon is rotationally symmetric.
- Lucide `size` and `strokeWidth` props work the same way on `HugeiconsIcon`. Lucide `absoluteStrokeWidth` maps to the same prop name, which only works with a numeric `size`.

## Old Hugeicons Packages

The old packages exported one React component per icon:

| Old package | Replace with |
| --- | --- |
| `hugeicons-react` | `@hugeicons/react` + `@hugeicons/core-free-icons` |
| `@hugeicons/react-pro` | `@hugeicons/react` + `@hugeicons-pro/core-*` |
| `hugeicons-react-native` | `@hugeicons/react-native` + `@hugeicons/core-free-icons` + `react-native-svg` |
| `@hugeicons/react-native-pro` | `@hugeicons/react-native` + `@hugeicons-pro/core-*` + `react-native-svg` |

```tsx
// Before
import { Home01Icon } from "hugeicons-react";
<Home01Icon size={20} />;

// After
import { HugeiconsIcon } from "@hugeicons/react";
import { Home01Icon } from "@hugeicons/core-free-icons";
<HugeiconsIcon icon={Home01Icon} size={20} />;
```

- Most names stay the same, so the change is mechanical: move the import and wrap each usage.
- For the old Pro packages, `variant` and `type` become the package: `variant="solid" type="sharp"` is `@hugeicons-pro/core-solid-sharp`. Without them, use `core-stroke-rounded`.
- Delete the `hugeiconsLicense(...)` call and its import. The license now belongs to the registry setup.
- Digits that stand alone are now spelled out (`Html5Icon` → `HtmlFiveIcon`, `Sorting19Icon` → `SortingOneNineIcon`), and letter pairs are upper case (`SortingAz01Icon` → `SortingAZ01Icon`). The old Pro spelling `Brecket` is now `Bracket`.

## Exports Renamed in 4.3

Upgrading `@hugeicons/core-free-icons` from 4.2 can fail with `has no exported member`:

| 4.2 name | Current name |
| --- | --- |
| `Clock1Icon` … `Clock9Icon` | `ClockHourOneIcon` … `ClockHourNineIcon` |
| `Clock10Icon`, `Clock11Icon`, `Clock12Icon` | `ClockHour10Icon`, `ClockHour11Icon`, `ClockHour12Icon` |
| `ArrowDown10Icon`, `ArrowUp10Icon` | `ArrowDownOneZeroIcon`, `ArrowUpOneZeroIcon` |
| `Calendar1Icon` | `CalendarDateOneIcon` |
| `CalendarMinus2Icon` | `CalendarMinusIcon` |
| `CircleSlash2Icon` | `CircleSlashTwoIcon` |

These have only a similar icon, so check the result with the user:

| 4.2 name | Nearest icon |
| --- | --- |
| `ArrowDownAzIcon`, `ArrowUpZaIcon` | `ArrowDownAZIcon`, `ArrowUpZAIcon` |
| `Axis3DIcon`, `FileAxis3DIcon` | `AxisThreeDIcon`, `FileAxisThreeDIcon` |
| `BookUp2Icon` | `BookUpTwoIcon` |
| `Building2Icon` | `BuildingIcon` or `Building02Icon` |
| `CalendarCheck2Icon`, `CalendarPlus2Icon`, `CalendarX2Icon` | `CalendarCheckIcon`, `CalendarPlusIcon`, `CalendarXIcon` |
| `FlipHorizontal2Icon`, `FlipVertical2Icon` | `FlipHorizontalIcon`, `FlipVerticalIcon` |
| `Flower2Icon`, `Gamepad2Icon` | `FlowerIcon`, `GamepadIcon` |

`Heading1Icon`, `Heading2Icon`, `Heading4Icon`, `Heading5Icon`, `Heading6Icon`, and `BottleWineIcon` were removed. `Heading01Icon` to `Heading06Icon` are variants of a plain "H", not heading levels.
