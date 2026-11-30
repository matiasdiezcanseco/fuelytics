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

## Project layout

- `src/app/` contains the Expo Router tabs and the reserved `/drive`, `/refuel`,
  and `/setup` routes. The shell opens Summary.
- `src/domain/` is the public entry point for pure TypeScript domain logic.
  Jest runs only the domain tests.
- `src/db/` contains the SQLite schema and initializes the local database.
  Run `npm run db:generate` after editing the schema and commit the generated
  files in `drizzle/`. Expo bundles the SQL and applies it before showing the
  routes.
- Future repositories can use `createDatabase` with the SQLite connection
  provided by the root. Screens should access repositories through TanStack
  Query hooks. `src/state/app-store.tsx` holds in-memory state.
- `src/theme/tokens.json` is shared by NativeWind and navigation. A role uses
  its base utility in light mode and the matching dark utility in dark mode,
  for example `bg-background dark:bg-background-dark`. The native build embeds
  Barlow and Barlow Semi Condensed.
