import tokens from "./tokens.json";

export const colors = tokens.colors;
export const fonts = tokens.fonts;

export const tones = {
  primary: colors.primary,
  value: colors["strong-muted"],
  secondary: colors.secondary,
  muted: colors.tertiary,
  inverse: colors["on-accent"],
  good: colors.good,
  ac: colors["ac-on"],
  warning: colors.warning,
  error: colors.destructive,
} as const;

export const space = {
  screen: 20,
  section: 28,
  panel: 16,
  touch: 44,
} as const;

export const radius = {
  panel: 18,
  pill: 999,
  sheet: 28,
} as const;
