module.exports = {
  testEnvironment: "node",
  testMatch: [
    "<rootDir>/scripts/**/*.test.cjs",
    "<rootDir>/src/db/**/*.test.ts",
    "<rootDir>/src/domain/**/*.test.ts",
    "<rootDir>/src/navigation/**/*.test.ts",
    "<rootDir>/src/components/**/*.test.ts",
  ],
  transform: {
    "^.+\\.ts$": [
      "babel-jest",
      { configFile: false, presets: ["babel-preset-expo"] },
    ],
  },
};
