import { Touchable } from "./touchable";
import type { ReactNode } from "react";
import { StyleSheet, View, type PressableProps } from "react-native";
import { colors, interactionOpacity } from "../../theme";
import Animated from "react-native-reanimated";
import { dropIn, useMotion } from "./motion";
import { Icon, type IconName, type IconTone } from "./icon";
import { StatusDot, type StatusTone } from "./metrics";
import { Text, type TextTone } from "./text";

export function ListRow({
  label, detail, detailIcon, value, valueDetail, icon, iconTone = "secondary", labelTone,
  labelWeight, chevron, status, middle, trailing, onPress, onLongPress, disabled, selected, busy,
  divider = false, variant = "default", accessibilityLabel, accessibilityHint, accessibilityValue, error,
  accessibilityActions, onAccessibilityAction,
}: {
  label: string;
  detail?: string;
  detailIcon?: IconName;
  value?: string | number;
  valueDetail?: string;
  icon?: IconName;
  iconTone?: IconTone;
  labelTone?: TextTone;
  labelWeight?: "regular" | "medium" | "semibold";
  chevron?: boolean;
  status?: StatusTone;
  middle?: ReactNode;
  trailing?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  busy?: boolean;
  selected?: boolean;
  divider?: boolean;
  variant?: keyof typeof variants;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityValue?: string;
  error?: string;
} & Pick<PressableProps, "accessibilityActions" | "onAccessibilityAction">) {
  const messageIn = useMotion(dropIn);
  const config = variants[variant];
  const statusDot = status && <StatusDot tone={status} />;
  const content = (
    <>
      {icon && <Icon name={icon} tone={iconTone} size={20} />}
      {config.statusPosition === "start" && statusDot}
      <View style={config.labelStyle}>
        <Text
          variant={config.labelVariant}
          tone={labelTone ?? config.labelTone}
          weight={labelWeight}
        >
          {label}
        </Text>
        {detail && (
          <View style={styles.detail}>
            <View style={styles.detailText}><Text variant="caption">{detail}</Text></View>
            {detailIcon && <Icon name={detailIcon} size={13} tone={detailIcon === "acOn" ? "ac" : "secondary"} />}
          </View>
        )}
      </View>
      {middle && <View style={styles.middle}>{middle}</View>}
      {(value !== undefined || (config.statusPosition === "value" && status)) && (
        <View style={config.valueStyle}>
          {value !== undefined && (
            <View style={styles.value}>
              <Text variant={config.valueVariant} tone={config.valueTone} align="right">
                {value}
              </Text>
              {valueDetail && <Text variant="footnote" align="right">{valueDetail}</Text>}
            </View>
          )}
          {config.statusPosition === "value" && statusDot}
        </View>
      )}
      {trailing}
      {config.statusPosition === "end" && statusDot}
      {chevron && <Icon name="chevronRight" size={16} tone="muted" />}
    </>
  );

  const rowStyle = [
    styles.row,
    (detail || valueDetail) && styles.twoLine,
    config.rowStyle,
    divider && !error && styles.divided,
  ];

  const row = !onPress && !onLongPress ? (
    <View style={rowStyle}>{content}</View>
  ) : (
    <Touchable
      accessibilityRole={selected === undefined ? "button" : "radio"}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={onAccessibilityAction}
      accessibilityValue={accessibilityValue === undefined ? undefined : { text: accessibilityValue }}
      accessibilityState={{ checked: selected, disabled, busy }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => [rowStyle, (pressed || disabled) && styles.dimmed]}
    >
      {content}
    </Touchable>
  );

  if (!error) return row;
  return (
    <View style={divider && styles.divided}>
      {row}
      <Animated.View entering={messageIn} style={styles.message}>
        <Text variant="caption" tone="error" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  twoLine: { minHeight: 64, gap: 14 },
  record: { minHeight: 72, gap: 14 },
  choice: { minHeight: 68, gap: 14 },
  outline: { minHeight: 60 },
  control: { minHeight: 68, gap: 12 },
  divided: { borderBottomWidth: 1, borderBottomColor: colors.border },
  message: { paddingBottom: 10 },
  label: { flex: 1 },
  value: { flexShrink: 1, alignItems: "flex-end" },
  detail: { flexDirection: "row", alignItems: "center", gap: 6 },
  detailText: { flexShrink: 1 },
  metricLabel: { flexBasis: 104, flexShrink: 1 },
  metricValue: { width: 56, flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 8 },
  middle: { flex: 1 },
  dimmed: { opacity: interactionOpacity },
});

const defaultVariant = {
  rowStyle: undefined,
  labelStyle: styles.label,
  labelVariant: "body",
  labelTone: "primary",
  valueStyle: styles.value,
  valueVariant: "body",
  valueTone: "value",
  statusPosition: "end",
} as const;

const variants = {
  default: defaultVariant,
  record: { ...defaultVariant, rowStyle: styles.record, valueVariant: "heading", valueTone: "primary" },
  choice: { ...defaultVariant, rowStyle: styles.choice, labelVariant: "subtitle" },
  metric: {
    ...defaultVariant,
    labelStyle: styles.metricLabel,
    valueStyle: styles.metricValue,
    valueTone: "primary",
    statusPosition: "value",
  },
  outline: { ...defaultVariant, rowStyle: styles.outline, labelTone: "value", statusPosition: "start" },
  control: { ...defaultVariant, rowStyle: styles.control },
} as const;
