// Builds a release APK on this machine, without EAS.
// Usage: node scripts/build-apk-local.cjs
// Regenerates the native android/ project (Continuous Native Generation), runs Gradle's
// assembleRelease and copies the result to dist/fuelytics-<version>.apk.
// Needs JDK 17 and the Android SDK (ANDROID_HOME). The APK is signed with the debug keystore
// from the Expo template, so it installs side by side only with other locally built APKs.
const { spawnSync } = require("node:child_process");
const { copyFileSync, mkdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");

const root = join(__dirname, "..");
const isWindows = process.platform === "win32";

function run(command, args, cwd) {
  console.log(`\n> ${command} ${args.join(" ")}`);
  const result = spawnSync(command, args, { cwd, stdio: "inherit", shell: isWindows });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const { version } = JSON.parse(readFileSync(join(root, "app.json"), "utf8")).expo;

run("npx", ["expo", "prebuild", "--platform", "android", "--clean", "--no-install"], root);

const androidDir = join(root, "android");
run(join(androidDir, isWindows ? "gradlew.bat" : "gradlew"), ["assembleRelease"], androidDir);

const built = join(androidDir, "app", "build", "outputs", "apk", "release", "app-release.apk");
const outDir = join(root, "dist");
const out = join(outDir, `fuelytics-${version}.apk`);
mkdirSync(outDir, { recursive: true });
copyFileSync(built, out);
console.log(`\nAPK ready: ${out}`);
