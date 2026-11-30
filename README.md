# Fuelytics

Fuelytics is an Android-first Expo app for recording Drives and Refuels and
reading consumption statistics per Vehicle. Data is stored on the device.

## Development

Install Node.js 22.13 or later, JDK 17, and Android Studio with Android SDK
Platform 37 and the Android SDK Platform-Tools. Configure the SDK environment
and set up a USB-debugging device or an emulator.
[Expo Android setup](https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=physical&mode=development-build)

```sh
npm ci
npm test -- --runInBand
npx tsc --noEmit
```

Build and install the local development app with a connected device or running
emulator:

```sh
npm run android -- --device
```

For subsequent JavaScript changes, run `npm start` and open the installed
development app. Re-run the Android build after changing native dependencies
or configuration. To check the Android JavaScript bundle without a device,
run `npx expo export --platform android`.

## Design system

Build screens and feature components with `src/components/ui`. Start with the
[V2 design references](docs/design/README.md) and the
[component guide](src/components/ui/README.md). To add a component, put it in
`src/components/ui`, use the shared tokens in `src/theme`, export it from
`src/components/ui/index.ts`, and add a usage example to the developer gallery
at `fuelytics://ui-gallery`.

`npm test` runs the UI guard against the app source. Run `npm run check:ui`
to check the source on its own. The guard flags raw hex colours in screens
and feature components.
Use `Touchable` for press feedback. The check reserves React Native's
`Pressable` for the `Touchable` implementation.

## Project layout

- `src/app/` contains the Summary, History and Settings tabs and the
  first-launch `/setup` flow. The `/drive`, `/refuel` and `/vehicle` routes
  create and edit records. The app opens Summary when a Vehicle is available.
- `src/domain/` is the public entry point for pure TypeScript domain logic.
  Jest covers the domain and tab navigation.
- `src/db/` contains the SQLite schema and initializes the local database.
  Run `npm run db:generate` after editing the schema and commit the generated
  files in `drizzle/`. Expo bundles the SQL and applies it before showing the
  routes.
- The repositories in `src/db/` wrap Drizzle reads and writes for settings and
  setup (`app-repository.ts`), Vehicles (`vehicle-repository.ts`), Drives
  (`drive-repository.ts`), Refuels (`refuel-repository.ts`) and Backup
  (`backup-repository.ts`). Screens use TanStack Query hooks in
  `src/state/{app,drive,refuel,backup}-queries.ts`. Mutations invalidate affected
  query keys. Drive and Refuel queries are keyed by Active Vehicle id, and
  Summary derives its figures from those query results.
- Startup loads settings from SQLite into `src/state/app-store.tsx` before
  opening routes. Settings mutations persist first, then apply the committed
  values to Zustand. Setup saves the first Vehicle and settings in a single
  transaction. If a saved Active Vehicle is unavailable, startup uses the
  earliest-created non-archived Vehicle, or opens setup if none exist.
- `unitsForPreset` returns separate Display units and Input units. Refuel
  volume uses `inputUnits.volume`, which defaults to US Gallons in both presets.
  Inverse consumption conversion at zero returns `null`.
- `src/theme/tokens.json` defines the V2 palette and Manrope font families.
  Expo loads Manrope on startup. The V2 components and their developer gallery
  are documented in [the design system guide](src/components/ui/README.md).
