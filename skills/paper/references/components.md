# Components

Load the relevant `get_guide` topics before each kind of work. Start with `components/using`. Add `components/creating` for source edits, `components/extracting` for conversion and `components/breaking-changes` for API or component replacement.

## Locate the owner

- `get_basic_info.components` includes unused definitions. `get_node_info` distinguishes a definition preview (`codeComponent`) from an instance and lists prop controls. Read the placed parent with `get_jsx` and its definition with `get_jsx_component`. Use `expandInstances: true` only for inspection. Writing expanded JSX back turns instances into plain layers.
- A parent prop can drive several parts. Changing a default won't affect a supplied slot. A direct style, text or deletion override on a rendered layer outranks both the prop and the definition. Check `[override]` in the tree, JSX comments and write results before diagnosing a failed edit.
- Keep inherited content by omitting the slot. Supply editable layers through `children` or a named slot. `Action={Button}` passes a type the parent renders. `action={<Button />}` supplies an independent instance if the prop is a slot.

## Author and place

Pass one pure function module as `jsx` to `write_jsx_component({fileId, jsx})`. It returns `createdComponents[0].id` without placing anything. Return a single explicit root on every path. For example, this notice exposes an optional action and a density setting.

```tsx
export default function Notice({
  compact = false,
  children = <span>Saved</span>,
  end,
  style
}: {
  compact?: boolean
  children?: JSX.Element
  end?: JSX.Element
  style?: React.CSSProperties
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center',
      gap: compact ? 4 : 8, padding: compact ? 8 : 16, ...style }}>
      {children}{end}
    </div>
  )
}
```

Substitute the returned ID in the `write_jsx` input:

```tsx
import Notice from 'paper:components/<componentId>'
<Notice compact end={<span>Undo</span>}><span>Draft saved</span></Notice>
```

- Destructure optional props with inline types in panel order. Give value and component props defaults. Define main slot defaults in the parameter list so they stay editable. Leave optional extras empty. Spread `style` last on the root. Use one setting per design decision, literal unions for choices and `JSX.Element[]` for collections of layers.
- Annotate string props in the inline type with `/** @control color */` or `/** @control image */`. Pass token colors through intact. Other tags in that comment refine the control: `@label`, `@option sm Small` (once per enum value), `@placeholder` for text, and `@min`, `@max`, `@step`, `@unit px` for numbers. Start each tag on its own line. Ranges guide the control without limiting values, and units only affect display. `Paper.Component` requires an imported default. Arbitrary JSON lacks a visual control.
- Only default imports from `paper:components/…` and `paper:shaders/…`. Model states as props. No hooks, DOM, requests, handlers, package imports or stylesheet dependencies. Use HTTPS or data URLs inside components, including supplied props and slots.

## Edit without losing local work

- `update_props({fileId, updates: [{nodeIds: [noticeId], props: {compact: true}}]})` keeps the instance. Use `resetProps: ["compact"]` for the default. Component-valued settings take `{"$component": "<componentId>"}`.
- `write_jsx({fileId, targetNodeId: noticeId, slot: "end", mode: "replace", jsx: "<span>Retry</span>"})` swaps only that slot. Use `insert-children` to append. Edit supplied text in place when only copy changes. Omitting `slot` in replace mode replaces the instance itself. Replaying JSX comments cannot restore overrides.
- Preserve intentional overrides. For a requested reset, restore one style to its rendered value or target the smallest subtree with `reset_overrides`. A full reset also clears manual sizes and nested changes. To promote a local change, edit the definition, check other variants and clear only the now-redundant local change in scope. Detaching via Paper's context menu severs future updates.
- For shared changes read fresh source and pass the existing `componentId`. Keep each `$id` with its element. Never mint or copy IDs onto new elements. Reuse elements across variants and stable list keys across reorders. Inspect dropped-ID warnings immediately and restore the original associations if accidental.

## Convert or migrate

1. For extraction search all in-scope pages by distinctive text or style. Compare copies, including outliers. Reuse a fitting definition or extract shared layout with variations as props and independent parts as slots.
2. For existing definitions run `find_nodes({fileId, componentId})`. `total` includes definition previews. `instanceCount` measures rendered uses. Trace `renderedBy` into parent code and inspect imports, root wrappers, default slots and inactive branches even when there are no matches.
3. For extraction compare one replacement against its before screenshot before converting the rest. For breaking changes inventory affected props and overrides first. When no compatibility layer is needed, add the new control, migrate uses, verify them, then remove the unused control. Migrate placed values with `update_props` and parent calls in source. Verify each stage before retiring old inputs. Obtain explicit approval before adding any compatibility bridge, even temporarily.
4. Repeat the search, inspect remaining matches and review affected screens. A retired definition can remain after its last use. Report remaining hand-built copies, affected components and any overrides that could not carry over.
