// Bumps the app version (user-facing versionName) for a release.
// Usage: node scripts/release-version.cjs <patch|minor|major>
// Writes the new version to package.json, package-lock.json and app.json, and prints it.
// The Android versionCode is not touched here: EAS keeps it remotely and auto-increments it per build.
const { readFileSync, writeFileSync } = require("node:fs");
const { join } = require("node:path");

const BUMPS = ["patch", "minor", "major"];

/** @returns {string} `current` bumped by `bump` (semver, no pre-release). */
function nextVersion(current, bump) {
  const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);
  if (!match) throw new Error(`invalid version: ${current}`);
  const [major, minor, patch] = match.slice(1).map(Number);
  switch (bump) {
    case "major":
      return `${major + 1}.0.0`;
    case "minor":
      return `${major}.${minor + 1}.0`;
    case "patch":
      return `${major}.${minor}.${patch + 1}`;
    default:
      throw new Error(`invalid bump: ${bump} (expected ${BUMPS.join(", ")})`);
  }
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function writeJson(path, value) {
  writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
}

/** Applies the bump to the project at `root` and returns the new version. */
function bumpProject(root, bump) {
  const pkgPath = join(root, "package.json");
  const lockPath = join(root, "package-lock.json");
  const appPath = join(root, "app.json");

  const pkg = readJson(pkgPath);
  const app = readJson(appPath);
  if (pkg.version !== app.expo.version) {
    throw new Error(
      `version mismatch: package.json is ${pkg.version}, app.json is ${app.expo.version}`,
    );
  }

  const next = nextVersion(pkg.version, bump);
  pkg.version = next;
  app.expo.version = next;
  writeJson(pkgPath, pkg);
  writeJson(appPath, app);

  const lock = readJson(lockPath);
  lock.version = next;
  if (lock.packages && lock.packages[""]) lock.packages[""].version = next;
  writeJson(lockPath, lock);

  return next;
}

module.exports = { nextVersion, bumpProject };

if (require.main === module) {
  try {
    console.log(bumpProject(process.cwd(), process.argv[2]));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
