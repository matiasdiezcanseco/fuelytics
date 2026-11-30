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
  tabBar: 32,
} as const;

export const interactionOpacity = 0.55;

/** Durations in milliseconds and distances in points for UI motion. */
export const motion = {
  fast: 150,
  normal: 220,
  slow: 320,
  stagger: 50,
  rise: 8,
  swapDistance: 12,
  pressScale: 0.97,
} as const;

export const trendChart = {
  plotInset: 6,
  height: 100,
  lineColor: colors.primary,
  lineThickness: 1.75,
  pointRadius: 3,
  axisThickness: 1,
  axisLabelHeight: 12,
  gridColor: colors.border,
  referenceLine: {
    color: colors.tertiary,
    type: "dashed",
    dashWidth: 3,
    dashGap: 5,
    thickness: 1.25,
  },
  legend: { width: 16, height: 2, thickness: 1.5, dashGap: 2 },
} as const;
