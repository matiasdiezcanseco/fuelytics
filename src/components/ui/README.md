# Fuelytics V2 UI

Import components from `src/components/ui`. Use the palette and layout tokens
in `src/theme` when extending the design system or drawing a chart. Formats,
units, persistence, validation and navigation belong to the caller. Numbers
render with tabular figures and values are displayed as supplied.

## Layout and typography

| Component | Props |
| --- | --- |
| `Screen` | Scrolls `children` with V2 page padding. `variant="form"` uses the smaller top inset and keeps content and actions above the keyboard on Android and iOS. `gap` sets vertical spacing. `header` and `footer` pin content above and below the scroll area. Pass `scrollRef` to scroll programmatically (for example to validation feedback). `safeArea="tab"` leaves the bottom inset to the tab bar. Use `"sides"` when the navigator already handles the top and bottom. |
| `ScreenList` | Virtualized list with V2 page padding and spacing between items. Supply `data`, `keyExtractor`, `renderItem` and optional list header and footer. Supports the same `safeArea` modes as `Screen`. Set `animateItems` so items slide into a gap left by a removed item. Items on screen when the list opens appear without motion. |
| `ScreenHeaderInset` | Adds the top and side safe-area insets and V2 page padding to a fixed navigator header. |
| `CenteredScreen` | Fills the safe area and centers short loading or error content. |
| `Stack` | Vertical `children`, optional `fill` and `gap`. |
| `Inline` | Horizontal `children` with `gap`, `justify` (start, center, between, end), `align` (center, start, baseline, stretch) and `wrap`. |
| `Fill` | Gives a child an equal share of an `Inline` or fills remaining space in a column. Use it around paired sheet buttons. |
| `Divider` | A V2 hairline separator. |
| `LoadingIndicator` | A centered spinner with a required `accessibilityLabel` describing what's loading. |
| `Panel` | Surface for `children`. `variant` is default, sheet or outline. `padding` is all, list (horizontal only) or none. Use list padding for `ListRow` and `InputRow`. Set `accessibilityRole="radiogroup"` for a group of radio rows. Set `animateLayout` to ease size changes, such as a row being removed. |
| `Section` | `heading`, optional `description` and `children`. `variant="group"` uses the muted History date heading. |
| `Text` | `variant` is hero, title, vehicle, heading, body, secondary, caption, footnote, tile, input, subtitle, sheetTitle or heroUnit. Optional `tone`, `align`, `weight`, `numberOfLines` and accessibility text props. |
| `Icon` | Named decorative glyph with `name`, optional `tone` and `size`. See exported `iconNames` for the available names. Label controls that use icons. |

`Stack`, `Inline` and `Screen` accept gap presets tight, small, medium,
normal, panel, form and section. `Text` and `Icon` accept primary, value,
secondary, muted, inverse, good, ac, warning and error tones.

## Rows and controls

| Component | Props |
| --- | --- |
| `Button` | `label`, `onPress`, optional `variant` (primary, secondary, destructive, ghost), `size` (regular or compact), `icon`, `disabled` and `accessibilityLabel`. |
| `Touchable` | Native press props with a static `style` or a callback that takes `{ pressed }`. Set `pressScale` to shrink a compact control slightly while pressed. Use this when building new pressable components. |
| `IconButton` | Round action with `icon`, `onPress` and required `accessibilityLabel`. Optional `variant` (panel, sheet, ghost), glyph `size`, `align`, `expanded` and `disabled`. |
| `ListRow` | `label` with optional `detail`, `detailIcon`, `labelTone`, `labelWeight`, leading `icon` and `iconTone`, right-aligned `value` and `valueDetail`, `status`, `chevron`, `divider`, `middle` and `trailing` slots. `variant` is default, record (History), choice (sheet), metric (speed bands), outline (calculated result) or control (embedded form control). `error` displays validation feedback below the row. Actionable rows take `onPress`, `onLongPress`, `disabled`, `busy`, radio `selected` and optional `accessibilityLabel`, `accessibilityHint` and `accessibilityValue` (text), `accessibilityActions` and `onAccessibilityAction` for alternate actions. Keep rows with interactive slots nonpressable. |
| `SegmentedControl` | Controlled `value` and `onChange` with `options` (each a `label`, unique string `value` and optional `disabled`). Pass an undefined `value` for an unanswered field. Supply `accessibilityLabel`. `variant="inline"` fits inside a row. `disabled` disables the whole group. |
| `UnitChip` | `label` and optional `onPress`, `unitName` and `disabled`. Providing `onPress` shows a chevron. Supply `unitName` (for example, "Distance unit") to identify the control to screen readers. |
| `ChoiceCard` | Setup option with `label`, `description`, `selected`, `onPress` and optional `disabled` and `accessibilityLabel`. For sheet rows, supply `selected` and use `SelectionIndicator` in the row's trailing slot. |
| `SelectionIndicator` | Decorative circle with a check when `selected` is true. |
| `InputRow` | `label` and either one `field` or a pair of `fields`. Optional `prefix` (currency), `unit` (UnitChip props), `calculated`, `error`, `warning`, `disabled` and `divider`. Calculated input stays editable so the caller can let the user override it. |
| `Banner` | `message`, optional `title` and `tone` (info, warning or error). Use info for inline guidance. |

An `InputField` takes controlled `value` and `onChangeText`, standard
keyboard and focus props, optional `suffix` and `size` (short, regular,
wide or name). Supply `inputMode="numeric"` for a duration and
`inputMode="text"` for a name. Set each field's accessibility label in
a split row. Fields select their reading on focus so it can be
overwritten; set `selectTextOnFocus: false` to opt out. Pass `ref` to move
focus between fields, for example with `useFieldChain` in
`src/components/field-chain.ts`. For an editable calculated suggestion, pass the draft as
`value` and the suggestion as `placeholder`.

## Metrics and navigation

| Component | Props |
| --- | --- |
| `StatusDot` | `tone` (good, archived, warning or error) and optional `accessibilityLabel`. Pair it with text where it conveys a state. |
| `ValueWithUnit` | `value`, optional `unit` and `variant` (hero, tile, body, result). Values and units share one baseline. |
| `MetricTile` | `label`, `value` and optional `unit`. Place two in an `Inline align="stretch"` for an equal-width row. |
| `ProgressBar` | `fraction` between 0 and 1, `tone` (neutral, muted, highlight, ac) and optional `accessibilityLabel`. |
| `RangeBar` | Optional `band` with `start` and `end`, optional `marker`, and required `accessibilityLabel` describing the figures. Supply positions between 0 and 1, with start at or below end. Omit band and marker to show an empty track. |
| `ChartLegend` | Dashed reference-line swatch with a `label` and optional `accessibilityLabel`. |
| `ScreenHeader` | `title`, optional `subtitle`, `onBack`, `backLabel` and `backDisabled`. Default is centered. `variant="page"` is left-aligned. |
| `VehicleTrigger` | `name`, optional `detail`, `expanded` and `accessibilityLabel`, plus `onPress`. Use the default variant in Summary and `variant="compact"` under the History title. |
| `BottomSheet` | `onClose`, `children`, optional `title`, `visible` and `closeDisabled`. A title adds a close control. The scrim and Android back use the same close callback. Long content scrolls. |
| `Dialog` | Centered modal with `title`, scrollable `children` and `onClose` for Android back. Set `dismissOnBackdrop` to close on an outside tap. Supply the dialog actions as children. |
| `TabBar` | `activeKey` and ordered `items` with `key`, `label`, `icon`, `onPress` and optional `onLongPress`. Includes device insets by default. Set `safeArea={false}` for an embedded example. |

## Motion

Motion is short, eases out and never overshoots. Durations and distances
live in `motion` in `src/theme`. Curves, transitions and the components
below live in `motion.tsx`. Reanimated follows the Android "Remove
animations" setting, so every animation completes instantly when it's on.

Built-in motion: compact `Button`s, `IconButton`, `ChoiceCard` and tabs shrink
slightly when pressed. `SegmentedControl` and `TabBar` slide a pill to the
selection. `BottomSheet` slides up over a fading scrim and slides away
before it unmounts, so keep it mounted and toggle `visible`. `Dialog`
settles in from slightly smaller. `ProgressBar` and `RangeBar` fill on first
appearance and glide between values. `Banner` and field errors drop in, and
`SelectionIndicator` fills in.

| Component | Props |
| --- | --- |
| `Reveal` | Fades and lifts `children` in when they first mount. Pass an `index` to stagger a column of cards. |
| `Swap` | Replays `children` softly when `swapKey` changes. `direction` (-1, 0 or 1) slides them in from that side. `gap` spaces the children like `Stack`. Nothing animates on the first render. |
| `Presence` | List item whose position changes glide. Set `enter` to fade it in on mount and `exit` to fade it out on removal. Leave `exit` off for content replaced in the same place. |

## Developer gallery

With the Android development app connected to Metro, open
`fuelytics://ui-gallery`. For a connected Android device with ADB available:

```sh
adb shell am start -a android.intent.action.VIEW -d "fuelytics://ui-gallery" com.matiasdiezcanseco.fuelytics
```

The route is guarded by `__DEV__` and is available during setup and after it.
