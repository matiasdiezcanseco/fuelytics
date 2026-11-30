module.exports = {
  testEnvironment: "node",
  testMatch: ["<rootDir>/src/domain/**/*.test.ts"],
  transform: {
    "^.+\\.ts$": [
      "babel-jest",
      { configFile: false, presets: ["babel-preset-expo"] },
    ],
  },
};
