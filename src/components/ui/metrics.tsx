import { StyleSheet, View } from "react-native";
import { colors, radius, space } from "../../theme";
import { Text } from "./text";

const statusColors = { good: colors.good, archived: colors.tertiary, warning: colors.warning, error: colors.destructive };
export type StatusTone = keyof typeof statusColors;

export function StatusDot({ tone = "good", accessibilityLabel }: {
  tone?: StatusTone;
  accessibilityLabel?: string;
}) {
  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[
        styles.dot,
        tone === "archived" || tone === "error"
          ? { borderWidth: 1.5, borderColor: statusColors[tone] }
          : { backgroundColor: statusColors[tone] },
      ]}
    />
  );
}

export function ValueWithUnit({ value, unit, variant = "body", stacked = false }: {
  value: number | string;
  unit?: string;
  variant?: "hero" | "tile" | "body" | "record" | "result";
  stacked?: boolean;
}) {
  const valueVariant = {
    hero: "hero", tile: "tile", body: "body", record: "heading", result: "sheetTitle",
  } as const;
  const unitVariant = {
    hero: "heroUnit", tile: "secondary", body: "caption", record: "footnote", result: "secondary",
  } as const;

  if (stacked) return (
    <View style={styles.stackedValue}>
      <Text variant={valueVariant[variant]}>{value}</Text>
      {unit && <Text variant={unitVariant[variant]}>{unit}</Text>}
    </View>
  );

  return (
    <Text variant={valueVariant[variant]} numberOfLines={1}>
      {value}
      {unit && (
        <Text variant={unitVariant[variant]}>
          {variant === "hero" ? "\u2002" : "\u00a0"}{unit}
        </Text>
      )}
    </Text>
  );
}

export function MetricTile({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <View style={styles.tile}>
      <Text variant="caption">{label}</Text>
      <ValueWithUnit value={value} unit={unit} variant="tile" />
    </View>
  );
}

const barColors = {
  neutral: colors["neutral-bar"],
  muted: colors["strong-muted"],
  highlight: colors.primary,
  ac: colors["ac-on"],
};

export function ProgressBar({ fraction, tone = "neutral", accessibilityLabel }: {
  fraction: number;
  tone?: keyof typeof barColors;
  accessibilityLabel?: string;
}) {
  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
      style={styles.progressTrack}
    >
      <View style={[styles.progressFill, { width: `${fraction * 100}%`, backgroundColor: barColors[tone] }]} />
    </View>
  );
}

export function RangeBar({ band, marker, accessibilityLabel }: {
  band?: { start: number; end: number };
  marker?: number;
  accessibilityLabel: string;
}) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={accessibilityLabel} style={styles.range}>
      <View style={styles.rangeTrack}>
        {band && <View style={[styles.band, { left: `${band.start * 100}%`, right: `${(1 - band.end) * 100}%` }]} />}
      </View>
      {marker !== undefined && <View style={[styles.marker, { left: `${marker * 100}%` }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { width: 8, height: 8, borderRadius: 4 },
  stackedValue: { alignItems: "flex-end" },
  tile: { flex: 1, gap: 14, padding: space.panel, borderRadius: radius.panel, backgroundColor: colors.panel },
  progressTrack: { height: 3, borderRadius: 2, backgroundColor: colors.track, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 2 },
  range: { height: 16, justifyContent: "center" },
  rangeTrack: { height: 4, borderRadius: 2, backgroundColor: colors["range-track"], overflow: "hidden" },
  band: { position: "absolute", height: "100%", borderRadius: 2, backgroundColor: colors["range-band"] },
  marker: {
    position: "absolute",
    top: 0,
    width: 16,
    height: 16,
    borderRadius: 8,
    marginLeft: -8,
    borderWidth: 3,
    borderColor: colors.background,
    backgroundColor: colors.primary,
  },
});
