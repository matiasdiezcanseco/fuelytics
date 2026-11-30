import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { colors, motion, radius, space } from "../../theme";
import { timing } from "./motion";
import { Inline } from "./layout";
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

export function ValueWithUnit({ value, unit, variant = "body" }: {
  value: number | string;
  unit?: string;
  variant?: "hero" | "tile" | "body" | "result";
}) {
  if (variant === "hero") return (
    <Inline align="baseline" gap="medium" wrap>
      <Text variant="hero" numberOfLines={1}>{value}</Text>
      {unit && <Text variant="heroUnit">{unit}</Text>}
    </Inline>
  );

  const valueVariant = {
    tile: "tile", body: "body", result: "sheetTitle",
  } as const;
  const unitVariant = {
    tile: "secondary", body: "caption", result: "secondary",
  } as const;

  return (
    <Text variant={valueVariant[variant]} numberOfLines={1}>
      {value}
      {unit && (
        <Text variant={unitVariant[variant]}>
          {"\u00a0"}{unit}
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

/** Eases a value towards `target`, starting from `initial` on the first render. */
function useGlide(target: number, initial = target) {
  const value = useSharedValue(initial);
  useEffect(() => {
    value.value = withTiming(target, timing(motion.slow));
  }, [target, value]);
  return value;
}

function useTrackWidth() {
  const width = useSharedValue(0);
  return {
    width,
    onLayout: ({ nativeEvent }: { nativeEvent: { layout: { width: number } } }) => {
      width.value = nativeEvent.layout.width;
    },
  };
}

export function ProgressBar({ fraction, tone = "neutral", accessibilityLabel }: {
  fraction: number;
  tone?: keyof typeof barColors;
  accessibilityLabel?: string;
}) {
  // Fills from empty when it first appears, then glides between values.
  const fill = useGlide(fraction, 0);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.value * 100}%` }));

  return (
    <View
      accessible={Boolean(accessibilityLabel)}
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
      style={styles.progressTrack}
    >
      <Animated.View style={[styles.progressFill, { backgroundColor: barColors[tone] }, fillStyle]} />
    </View>
  );
}

export function RangeBar({ band, marker, accessibilityLabel }: {
  band?: { start: number; end: number };
  marker?: number;
  accessibilityLabel: string;
}) {
  // On first appearance the band opens out from its middle; later changes slide it.
  const middle = marker ?? (band ? (band.start + band.end) / 2 : 0.5);
  const start = useGlide(band?.start ?? middle, middle);
  const end = useGlide(band?.end ?? middle, middle);
  const markerAt = useGlide(marker ?? middle);
  const bandShown = useGlide(band ? 1 : 0, 0);
  const markerShown = useGlide(marker === undefined ? 0 : 1, 0);
  const track = useTrackWidth();

  const bandStyle = useAnimatedStyle(() => ({
    opacity: bandShown.value,
    left: start.value * track.width.value,
    width: Math.max(0, end.value - start.value) * track.width.value,
  }));
  const markerStyle = useAnimatedStyle(() => ({
    opacity: track.width.value > 0 ? markerShown.value : 0,
    transform: [
      { translateX: markerAt.value * track.width.value - MARKER / 2 },
      { scale: 0.6 + markerShown.value * 0.4 },
    ],
  }));

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={track.onLayout}
      style={styles.range}
    >
      <View style={styles.rangeTrack}>
        <Animated.View style={[styles.band, bandStyle]} />
      </View>
      <Animated.View style={[styles.marker, markerStyle]} />
    </View>
  );
}

const MARKER = 16;

const styles = StyleSheet.create({
  dot: { width: 8, height: 8, borderRadius: 4 },
  tile: { flex: 1, gap: 14, padding: space.panel, borderRadius: radius.panel, backgroundColor: colors.panel },
  progressTrack: { height: 3, borderRadius: 2, backgroundColor: colors.track, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 2 },
  range: { height: 16, justifyContent: "center" },
  rangeTrack: { height: 4, borderRadius: 2, backgroundColor: colors["range-track"], overflow: "hidden" },
  band: { position: "absolute", height: "100%", borderRadius: 2, backgroundColor: colors["range-band"] },
  marker: {
    position: "absolute",
    top: 0,
    left: 0,
    width: MARKER,
    height: MARKER,
    borderRadius: MARKER / 2,
    borderWidth: 3,
    borderColor: colors.background,
    backgroundColor: colors.primary,
  },
});
