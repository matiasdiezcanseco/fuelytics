import { Touchable } from "./touchable";
import { StyleSheet, View } from "react-native";
import { colors, radius, space } from "../../theme";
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
      style={({ pressed }) => [
        styles.button,
        size === "compact" && styles.buttonCompact,
        container,
        (pressed || disabled) && { opacity: disabled ? 0.4 : 0.75 },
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
  placement = "inline",
}: Action & {
  icon: IconName;
  accessibilityLabel: string;
  expanded?: boolean;
  variant?: keyof typeof iconButtonVariants;
  size?: 16 | 18 | 20 | 22 | 24;
  align?: "center" | "start";
  placement?: "inline" | "floating";
}) {
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, expanded }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.iconButton,
        align === "start" && styles.iconButtonStart,
        iconButtonVariants[variant],
        placement === "floating" && styles.floatingIconButton,
        (pressed || disabled) && { opacity: disabled ? 0.35 : 0.7 },
      ]}
    >
      <Icon name={icon} size={size} />
    </Touchable>
  );
}

export function UnitChip({ label, onPress, accessibilityLabel, disabled }: {
  label: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  disabled?: boolean;
}) {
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
      accessibilityLabel={accessibilityLabel ?? `Change unit, ${label}`}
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
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.segments, variant === "inline" && styles.inlineSegments]}
    >
      {options.map((option) => {
        const checked = option.value === value;
        const isDisabled = disabled || option.disabled;
        return (
          <Touchable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: isDisabled }}
            disabled={isDisabled}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.segment,
              variant === "panel" ? styles.equalSegment : styles.inlineSegment,
              (pressed || isDisabled) && styles.dimmed,
            ]}
          >
            <View style={[styles.segmentPill, variant === "inline" && styles.inlineSegmentPill, checked && styles.checked]}>
              <Text variant="secondary" align="center" tone={checked ? "inverse" : "secondary"} weight={checked ? "semibold" : "medium"}>
                {option.label}
              </Text>
            </View>
          </Touchable>
        );
      })}
    </View>
  );
}

export function SelectionIndicator({ selected }: { selected: boolean }) {
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      style={[styles.selection, selected && styles.selectedIndicator]}
    >
      {selected && <Icon name="check" size={12} tone="inverse" />}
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
  floatingIconButton: { position: "absolute", bottom: space.screen, right: space.screen, elevation: 6 },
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
  dimmed: { opacity: 0.55 },
  segments: {
    flexDirection: "row",
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.panel,
  },
  inlineSegments: { backgroundColor: colors.background, gap: 2, paddingHorizontal: 3, paddingVertical: 0 },
  segment: { minHeight: space.touch, justifyContent: "center" },
  equalSegment: { flex: 1 },
  inlineSegment: { minWidth: space.touch },
  segmentPill: {
    minHeight: 40,
    borderRadius: radius.pill,
    justifyContent: "center",
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  inlineSegmentPill: { minHeight: 38, paddingHorizontal: 16 },
  checked: { backgroundColor: colors.accent },
  selection: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderColor: colors["selection-ring"],
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedIndicator: { borderColor: colors.accent, backgroundColor: colors.accent },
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
