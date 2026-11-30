import tokens from "./tokens.json";

const palette = tokens.colors;

// Keep the old utility names available while the V1 screens migrate.
const legacyColors = Object.fromEntries(
  Object.entries(tokens.legacyColors).map(([alias, role]) => [alias, palette[role as keyof typeof palette]]),
) as Record<keyof typeof tokens.legacyColors, string>;

export const colors = { ...palette, ...legacyColors };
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

export function useAppTheme() {
  return { isDark: true, colors };
}
