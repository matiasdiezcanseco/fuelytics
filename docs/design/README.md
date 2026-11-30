# Fuelytics UI design (V2, premium automotive)

The approved visual design. Build screens to match these references, using the design system in `src/components/ui`.

- `screens/`: PNG screenshots of each screen at 390 px wide (rendered at 2x).
- `source/`: the HTML source of each screen. Read it for exact colours, sizes, spacing and copy.
- `archive/v1/`: the earlier instrument-cluster design, kept for reference only.
- Live design canvas (owner only): https://claude.ai/code/artifact/6dab94ea-f095-43a9-a5c1-46ddacf076cb (page "V2 Premium automotive").

All numbers in the screens are sample data (PEN, Metric preset).

## Screens

| Screen | Screenshot |
| --- | --- |
| First launch, units step | `screens/Setup.png` |
| Summary | `screens/Summary.png` |
| Vehicle switcher | `screens/Switcher.png` |
| History | `screens/History.png` |
| New drive | `screens/NewDrive.png` |
| New refuel | `screens/NewRefuel.png` |
| Settings | `screens/Settings.png` |

Screens not drawn follow the same language: the add menu (New drive / New refuel) as a bottom sheet, confirmations, empty states, edit variants of the forms (adding a destructive Delete), the Vehicle add/edit form (list-row fields, centred header with back arrow), unit pickers as bottom sheets.

## Direction

Calm, premium automotive. Near-black ground, graphite panels with hairline dividers, large light numerals, label-left/value-right list rows, white pills for the selected option and the primary action, small green status dots for good states, and a floating pill tab bar where only the active tab shows its label. Data is monochrome; ice blue marks AC on; amber is reserved for warnings and red for errors and destructive actions. No car photo for now. Dark mode is the designed mode.

## Tokens

| Role | Value |
| --- | --- |
| Background | `#000000` |
| Panel (lists, tiles, tab bar) | `#161618` |
| Sheet | `#111113`; sheet list `#1C1C1F` |
| Raised / selected card / active tab | `#2A2A2E` |
| Hairline divider | `#2A2A2E` |
| Strong border (outline buttons) | `#38383C` |
| Bar track | `#2A2A2E` (range bar track `#38383C`) |
| Scrim | `rgba(0, 0, 0, 0.72)` |
| Text primary | `#F5F5F7` |
| Text strong-muted (values) | `#C7C7CC` |
| Text secondary | `#A1A1A6` |
| Icon muted / chevrons | `#8A8A8F` |
| Neutral data bars | `#6E6E73`; range band `#A1A1A6` |
| Selected pill / primary button | `#F5F5F7` with text `#000000` |
| Status good (dot) | `#4CD07D` |
| AC on | `#7CC4E8` |
| Warning | `#F5B544` |
| Error / destructive | `#FF6B6B` (text and outline), not used as a fill |

- Type: Manrope (300, 400, 500, 600). Tabular figures for every number.
- Scale: hero numeral 84/300 (letter-spacing -3); screen title 30/300; vehicle name 26/400; section heading 18/500; row text 15; secondary 13–14; tile value 28/400; form value 22/400.
- Radii: panels and tiles 18; pills and buttons fully rounded; sheet top 28.
- Spacing: screen padding 20; section gap 28; panel inner padding 16; list rows 56 (64–72 with two lines or inputs).
- Touch targets at least 44 px; primary buttons 56 px.
- Icons: 1.6–1.75 px stroke line icons, never emoji.
- Tab bar: floating, 16 px from the sides and 20 px from the bottom, 64 px tall, radius 32; active tab is a `#2A2A2E` pill with icon and label, others icon only with an accessible label.
