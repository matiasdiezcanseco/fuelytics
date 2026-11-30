const { colors, fonts, legacyColors } = require("./src/theme/tokens.json");

const aliases = Object.fromEntries(
  Object.entries(legacyColors).map(([alias, role]) => [alias, colors[role]]),
);

module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "media",
  theme: {
    extend: {
      colors: Object.fromEntries(
        Object.entries({ ...colors, ...aliases }).map(([role, value]) => [
          role,
          { DEFAULT: value, dark: value },
        ]),
      ),
      fontFamily: Object.fromEntries(
        Object.entries({
          ...fonts,
          readout: fonts.medium,
          "readout-semibold": fonts.semibold,
        }).map(([role, family]) => [`app-${role}`, [family]]),
      ),
    },
  },
};
