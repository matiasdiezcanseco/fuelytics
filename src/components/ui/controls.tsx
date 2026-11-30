import { useEffect, useRef } from "react";
import { StyleSheet, View, type LayoutRectangle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { colors, interactionOpacity, motion, radius, space } from "../../theme";
import { timing } from "./motion";
import { Touchable } from "./touchable";
import { unitChipAccessibilityLabel } from "./field-accessibility";
import { Icon, type IconName } from "./icon";
import { Text, type TextTone } from "./text";

type Action = {
  onPress: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
};

const buttonVariants = {
  primary: { container: { backgroundColor: colors.accent }, tone: "inverse" },
  secondary: { container: { borderWidth: 1, borderColor: colors["control-border"] }, tone: "primary" },
  destructive: { container: { borderWidth: 1, borderColor: colors.destructive }, tone: "error" },
  ghost: { container: {}, tone: "primary" },
} satisfies Record<string, { container: object; tone: TextTone }>;

export function Button({
  label, onPress, disabled, accessibilityLabel, variant = "primary", size = "regular", icon,
}: Action & {
  label: string;
  variant?: keyof typeof buttonVariants;
  size?: "regular" | "compact";
  icon?: IconName;
}) {
  const { container, tone } = buttonVariants[variant];
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      pressScale={size === "compact"}
      style={({ pressed }) => [
        styles.button,
        size === "compact" && styles.buttonCompact,
        container,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      {icon && <Icon name={icon} size={18} tone={tone} />}
      <View style={styles.shrink}>
        <Text
          variant={size === "compact" ? "body" : "subtitle"}
          align="center"
          tone={tone}
          weight={variant === "primary" ? "semibold" : "medium"}
        >
          {label}
        </Text>
      </View>
    </Touchable>
  );
}

const iconButtonVariants = {
  panel: { backgroundColor: colors.panel, borderColor: colors.border, borderWidth: 1 },
  sheet: { backgroundColor: colors["sheet-control"] },
  ghost: {},
} as const;

export function IconButton({
  icon, onPress, disabled, accessibilityLabel, expanded, variant = "panel", size = 20, align = "center",
}: Action & {
  icon: IconName;
  accessibilityLabel: string;
  expanded?: boolean;
  variant?: keyof typeof iconButtonVariants;
  size?: 16 | 18 | 20 | 22 | 24;
  align?: "center" | "start";
}) {
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, expanded }}
      onPress={onPress}
      disabled={disabled}
      pressScale
      style={({ pressed }) => [
        styles.iconButton,
        align === "start" && styles.iconButtonStart,
        iconButtonVariants[variant],
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <Icon name={icon} size={size} />
    </Touchable>
  );
}

export type UnitChipProps = {
  label: string;
  onPress?: () => void;
  unitName?: string;
  disabled?: boolean;
};

export function UnitChip({ label, onPress, unitName, disabled }: UnitChipProps) {
  const content = (
    <>
      <Text variant="caption" tone="value">{label}</Text>
      {onPress && <Icon name="chevronDown" size={12} tone="muted" />}
    </>
  );

  if (!onPress) return <View style={styles.chip}>{content}</View>;

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={unitChipAccessibilityLabel(label, unitName)}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [styles.chip, (pressed || disabled) && styles.dimmed]}
    >
      {content}
    </Touchable>
  );
}

export type SegmentOption<Value extends string> = {
  label: string;
  value: Value;
  disabled?: boolean;
};

export function SegmentedControl<Value extends string>({
  options, value, onChange, accessibilityLabel, variant = "panel", disabled,
}: {
  options: readonly SegmentOption<Value>[];
  value: Value | undefined;
  onChange: (value: Value) => void;
  accessibilityLabel: string;
  variant?: "panel" | "inline";
  disabled?: boolean;
}) {
  const pillInset = variant === "inline" ? 3 : 2;
  const layouts = useRef(new Map<Value, LayoutRectangle>());
  const pill = useSlidingHighlight();

  function placePill(animate: boolean) {
    const layout = value === undefined ? undefined : layouts.current.get(value);
    if (!layout) return pill.hide();
    pill.moveTo({ ...layout, y: layout.y + pillInset, height: layout.height - pillInset * 2 }, animate);
  }

  // Slide only when the selection changes; a resize repositions without motion.
  const placeRef = useRef(placePill);
  placeRef.current = placePill;
  useEffect(() => placeRef.current(true), [value]);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.segments, variant === "inline" && styles.inlineSegments]}
    >
      <Animated.View pointerEvents="none" style={[styles.segmentPill, pill.style]} />
      {options.map((option) => {
        const checked = option.value === value;
        const isDisabled = disabled || option.disabled;
        return (
          <Touchable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked, disabled: isDisabled }}
            disabled={isDisabled}
            onPress={() => onChange(option.value)}
            onLayout={({ nativeEvent }) => {
              layouts.current.set(option.value, nativeEvent.layout);
              if (checked) placePill(false);
            }}
            style={({ pressed }) => [
              styles.segment,
              variant === "panel" ? styles.equalSegment : styles.inlineSegment,
              (pressed || isDisabled) && styles.dimmed,
            ]}
          >
            <SegmentLabel label={option.label} checked={checked} />
          </Touchable>
        );
      })}
    </View>
  );
}

/** Cross-fades a segment label between its resting and selected colors as the pill arrives. */
function SegmentLabel({ label, checked }: { label: string; checked: boolean }) {
  const progress = useSharedValue(checked ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(checked ? 1 : 0, timing(motion.normal));
  }, [checked, progress]);
  const selectedStyle = useAnimatedStyle(() => ({ opacity: progress.value }));
  const restingStyle = useAnimatedStyle(() => ({ opacity: 1 - progress.value }));

  // The semibold label is wider, so it stays in flow and sets the segment width.
  return (
    <View importantForAccessibility="no-hide-descendants">
      <Animated.View style={selectedStyle}>
        <Text variant="secondary" align="center" tone="inverse" weight="semibold">{label}</Text>
      </Animated.View>
      <Animated.View style={[styles.segmentLabelOverlay, restingStyle]}>
        <Text variant="secondary" align="center" tone="secondary" weight="medium">{label}</Text>
      </Animated.View>
    </View>
  );
}

/**
 * Position and size of a highlight that glides between measured children,
 * as in the segmented control and tab bar.
 */
export function useSlidingHighlight() {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const width = useSharedValue(0);
  const height = useSharedValue(0);
  const opacity = useSharedValue(0);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    width: width.value,
    height: height.value,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  return {
    style,
    hide() {
      opacity.value = withTiming(0, timing(motion.fast));
    },
    moveTo(layout: LayoutRectangle, animate: boolean) {
      const glide = animate && opacity.value > 0;
      const to = (target: number) => glide ? withTiming(target, timing(motion.normal)) : target;
      x.value = to(layout.x);
      y.value = to(layout.y);
      width.value = to(layout.width);
      height.value = to(layout.height);
      opacity.value = animate ? withTiming(1, timing(motion.fast)) : 1;
    },
  };
}

export function SelectionIndicator({ selected }: { selected: boolean }) {
  const progress = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    progress.value = withTiming(selected ? 1 : 0, timing(motion.fast));
  }, [selected, progress]);
  const fill = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: 0.6 + progress.value * 0.4 }],
  }));

  return (
    <View importantForAccessibility="no-hide-descendants" style={styles.selection}>
      <Animated.View style={[styles.selectionFill, fill]}>
        <Icon name="check" size={12} tone="inverse" />
      </Animated.View>
    </View>
  );
}

export function ChoiceCard({
  label, description, selected, onPress, disabled, accessibilityLabel,
}: Action & { label: string; description?: string; selected: boolean }) {
  return (
    <Touchable
      accessibilityRole="radio"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      pressScale
      style={({ pressed }) => [
        styles.choice,
        selected && styles.choiceSelected,
        (pressed || disabled) && styles.dimmed,
      ]}
    >
      <View style={styles.choiceCopy}>
        <Text variant="heroUnit" tone="primary" weight="medium">{label}</Text>
        {description && <Text variant="secondary" tone={selected ? "value" : "secondary"}>{description}</Text>}
      </View>
      <SelectionIndicator selected={selected} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 56,
    borderRadius: radius.pill,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 8,
  },
  buttonCompact: { minHeight: 52, paddingHorizontal: 12 },
  shrink: { flexShrink: 1 },
  iconButton: {
    width: space.touch,
    height: space.touch,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonStart: { alignItems: "flex-start" },
  chip: {
    minHeight: 32,
    minWidth: space.touch,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
  },
  dimmed: { opacity: interactionOpacity },
  segments: {
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.panel,
  },
  inlineSegments: { backgroundColor: colors.background, gap: 2, paddingHorizontal: 3, paddingVertical: 0 },
  segment: { minHeight: space.touch, justifyContent: "center", paddingHorizontal: 4, paddingVertical: 6 },
  equalSegment: { flex: 1 },
  inlineSegment: { minWidth: space.touch, paddingHorizontal: 16, paddingVertical: 7 },
  segmentPill: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  segmentLabelOverlay: { ...StyleSheet.absoluteFill, justifyContent: "center" },
  selection: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderColor: colors["selection-ring"],
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  selectionFill: {
    position: "absolute",
    top: -1.5,
    left: -1.5,
    right: -1.5,
    bottom: -1.5,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.accent,
  },
  choice: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    padding: 18,
    borderRadius: radius.panel,
    backgroundColor: colors.panel,
  },
  choiceSelected: { backgroundColor: colors.raised },
  choiceCopy: { flex: 1, gap: 4 },
});
