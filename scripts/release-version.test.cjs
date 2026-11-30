const { mkdtempSync, readFileSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");

const { bumpProject, nextVersion } = require("./release-version.cjs");

describe("nextVersion", () => {
  it("bumps the patch", () => {
    expect(nextVersion("1.2.3", "patch")).toBe("1.2.4");
  });

  it("bumps the minor and resets the patch", () => {
    expect(nextVersion("1.2.3", "minor")).toBe("1.3.0");
  });

  it("bumps the major and resets minor and patch", () => {
    expect(nextVersion("1.2.3", "major")).toBe("2.0.0");
  });

  it("rejects an invalid version", () => {
    expect(() => nextVersion("v1", "patch")).toThrow("invalid version");
  });

  it("rejects an unknown bump", () => {
    expect(() => nextVersion("1.2.3", "none")).toThrow("invalid bump");
  });
});

describe("bumpProject", () => {
  let root;
  const read = (file) => JSON.parse(readFileSync(join(root, file), "utf8"));
  const write = (file, value) =>
    writeFileSync(join(root, file), JSON.stringify(value, null, 2) + "\n");

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "release-version-"));
    write("package.json", { name: "app", version: "1.0.0" });
    write("package-lock.json", {
      name: "app",
      version: "1.0.0",
      packages: { "": { name: "app", version: "1.0.0" } },
    });
    write("app.json", { expo: { name: "App", version: "1.0.0" } });
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it("writes the new version to package.json, the lockfile and app.json", () => {
    expect(bumpProject(root, "minor")).toBe("1.1.0");
    expect(read("package.json").version).toBe("1.1.0");
    expect(read("package-lock.json").version).toBe("1.1.0");
    expect(read("package-lock.json").packages[""].version).toBe("1.1.0");
    expect(read("app.json").expo.version).toBe("1.1.0");
  });

  it("refuses to bump when package.json and app.json disagree", () => {
    write("app.json", { expo: { name: "App", version: "0.9.0" } });
    expect(() => bumpProject(root, "patch")).toThrow("version mismatch");
    expect(read("package.json").version).toBe("1.0.0");
  });
});
