# Fuelytics UI design

The approved visual design for v1. Build screens to match these references.

- `screens/`: PNG screenshots of each screen at 390 px wide (rendered at 2x).
- `source/`: the HTML source of each screen. Read it for exact colours, sizes, spacing and copy.
- Live design canvas (owner only): https://claude.ai/code/artifact/6dab94ea-f095-43a9-a5c1-46ddacf076cb

All numbers in the screens are sample data (PEN, Metric preset).

## Screens

| Screen | Screenshot | Notes |
| --- | --- | --- |
| First launch, units step | `screens/Setup.png` | Last of 3 setup steps (Vehicle name, Currency, units). Metric or US preset. |
| Summary | `screens/Main.png` | Consumption gauge, driving totals, spending, AC on vs off, speed bands, trend. |
| Vehicle switcher | `screens/Switcher.png` | Bottom sheet opened from the header button on Summary and History. |
| History | `screens/History.png` | Drives and Refuels grouped by day, filter chips. Tap a row to edit. |
| New drive | `screens/NewDrive.png` | Shows the "Calculated" state on average speed and live Fuel used. |
| New refuel | `screens/NewRefuel.png` | Shows the non-blocking price warning state. |
| Settings | `screens/Settings.png` | Vehicles, Display units, Input units, Currency, Backup. |

Not designed yet; follow the same language when building them: the menu the + button opens (New drive / New refuel), delete confirmations, empty states, the edit variant of the Drive and Refuel forms (adds a Delete button), Vehicle add/edit form, unit pickers, and light mode.

## Direction

A night-time instrument cluster, kept restrained. The Summary gauge is the one showpiece; everything else is quiet. Small gauge motifs (History rows, unit presets) tie the screens together. Dark mode is the primary design; light mode should reuse the same roles on a light ground.

## Tokens

| Role | Value |
| --- | --- |
| Background | `#0F141A` |
| Surface (cards, sheets, inputs on ground) | `#171D25` |
| Surface panel (readout grids, fieldsets) | `#151B22` |
| Raised / selected segment | `#2A333F` |
| Hairline / border | `#222A34` (panels), `#2A333F` (controls) |
| Bar track | `#1D242D` |
| Tab bar | `#131920` |
| Text primary | `#E8ECF1` |
| Text secondary | `#9AA5B4` |
| Text tertiary | `#7D8898` |
| Text strong-muted | `#C9D1DB` |
| Accent (backlight amber): needle, primary button, active tab | `#FF9F43` |
| Text on accent | `#1A1206` |
| Calculated value text | `#FFC58C`, field border `1.5px dashed #B0702F`, fill `rgba(255,159,67,0.06)` |
| AC on (ice blue) | `#7CC4E8` |
| Neutral data bars | `#6B7889` |
| Warning (non-blocking) | `#F5C451`, text `#F3DFAE`, fill `rgba(245,196,81,0.1)` |

- Type: Barlow (400/500/600) for UI; Barlow Semi Condensed (500/600) for numeric readouts. Always tabular figures.
- Sizes: screen title 28, section heading 18 (15 secondary-coloured for list groups), body 16, secondary 14, units 12 to 14, readout values 22 to 30, gauge value 52.
- Radii: controls 12 to 14, panels 16 to 18, sheets 24, pills fully rounded.
- Touch targets at least 44 px; primary buttons 54 to 56 px tall.
- Icons: 1.75 px stroke line icons, never emoji.
- Gauge geometry: 240 degree sweep starting at 150 degrees (lower left), clockwise to 30 degrees (lower right). Summary scale 0 to 20 L/100 km; the band marks the Period's best-to-worst Drive.
