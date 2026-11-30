const { colors, fonts } = require("./src/theme/tokens.json");

module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "media",
  theme: {
    extend: {
      colors: Object.fromEntries(
        Object.entries(colors.light).map(([role, light]) => [
          role,
          { DEFAULT: light, dark: colors.dark[role] },
        ]),
      ),
      fontFamily: Object.fromEntries(
        Object.entries(fonts).map(([role, family]) => [`app-${role}`, [family]]),
      ),
    },
  },
};
