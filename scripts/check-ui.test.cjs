const { spawnSync } = require("node:child_process");
const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { dirname, join } = require("node:path");

const script = join(__dirname, "check-ui.cjs");

test("the app source passes the UI guard", () => {
  const result = spawnSync(process.execPath, [script], {
    cwd: join(__dirname, ".."),
    encoding: "utf8",
  });
  expect(result.stderr).toBe("");
  expect(result.status).toBe(0);
});

describe("UI guard rule fixtures", () => {
  let project;

  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "fuelytics-ui-"));
  });

  afterEach(() => rmSync(project, { recursive: true, force: true }));

  function check(files) {
    for (const [path, source] of Object.entries(files)) {
      const file = join(project, "src", path);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, source);
    }
    return spawnSync(process.execPath, [script], { cwd: project, encoding: "utf8" });
  }

  test("reports a raw hex colour in a nested screen and identifies its location", () => {
    const result = check({ "app/(tabs)/index.tsx": 'const panel = { backgroundColor: "#aabbccdd" };' });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("src/app/(tabs)/index.tsx:1:");
    expect(result.stderr).toContain("#aabbccdd");
  });

  test("allows a screen to use design system styles and Touchable press feedback", () => {
    const result = check({
      "app/drive.tsx": `
        import { Touchable } from "../components/ui";
        import { colors } from "../theme";
        // Replaces the old #16191D background.
        <Touchable style={({ pressed }) => ({ backgroundColor: pressed ? colors.panel : colors.background })} />;
      `,
      "components/ui/theme-preview.tsx": 'const swatch = "#16191D";',
    });

    expect(result.stderr).toBe("");
    expect(result.status).toBe(0);
  });

  test.each([
    ['import { Pressable as NativeButton } from "react-native";', "NativeButton"],
    ['import * as Native from "react-native";', "Native.Pressable"],
  ])("requires Touchable for Pressable imported via %s", (importLine, tag) => {
    const result = check({
      "components/ui/example.tsx": `
        ${importLine}
        <${tag} style={({ pressed }) => ({ opacity: pressed ? 0.75 : 1 })} />;
      `,
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("Use Touchable from src/components/ui instead of React Native Pressable.");
  });
});
