# Releasing

Android builds are produced by [EAS Build](https://docs.expo.dev/build/introduction/) and triggered from GitHub Actions.

## Workflows

- **CI** (`.github/workflows/ci.yml`) runs on every pull request and push to `main`: `npm run typecheck`, `npm run check:ui` and `npm test`.
- **Release** (`.github/workflows/release.yml`) is started by hand from the Actions tab, only on `main`. It runs CI first, then:
  1. Bumps the version (`patch`, `minor` or `major`) in `package.json`, `package-lock.json` and `app.json` with `scripts/release-version.cjs`, commits `Release vX.Y.Z` and tags `vX.Y.Z`. Choose `none` to rebuild the current version without a commit or tag.
  2. Queues the EAS build(s): `apk` (profile `personal`, sideloadable), `aab` (profile `store`, for Google Play) or `both`.
  3. Pushes the release commit and tag to `main`, only after EAS accepted the build(s).

The workflow does not wait for the build to finish; follow it and download the artifact from the project page on expo.dev.

## Versions

- `version` in `app.json` is the user-facing version name, bumped by the release workflow.
- The Android `versionCode` is stored on EAS (`appVersionSource: remote`) and auto-incremented on every `personal` and `store` build.

## EAS profiles (`eas.json`)

| Profile       | Output | Use                                   |
| ------------- | ------ | ------------------------------------- |
| `development` | APK    | Dev client for local development      |
| `personal`    | APK    | Release build to install directly     |
| `store`       | AAB    | Release build to upload to Google Play |

Run a profile locally with `npm run build:apk` or `npm run build:aab`.

## One-time setup

1. Create an Expo access token (expo.dev → Account settings → Access tokens) and save it as the `EXPO_TOKEN` repository secret.
2. Create the Android upload keystore on EAS before the first CI release, because CI builds run non-interactively and cannot generate one: run `npm run build:apk` locally once and let EAS generate the keystore, or run `npx eas-cli credentials -p android`.
