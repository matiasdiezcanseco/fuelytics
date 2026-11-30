import { Touchable } from "./touchable";
import type { ReactNode } from "react";
import { StyleSheet, View, type PressableProps } from "react-native";
import { colors } from "../../theme";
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
  variant?: "default" | "record" | "choice" | "metric" | "outline" | "control";
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityValue?: string;
  error?: string;
} & Pick<PressableProps, "accessibilityActions" | "onAccessibilityAction">) {
  const content = (
    <>
      {icon && <Icon name={icon} tone={iconTone} size={20} />}
      {variant === "outline" && status && <StatusDot tone={status} />}
      <View style={variant === "metric" ? styles.metricLabel : styles.label}>
        <Text
          variant={variant === "choice" ? "subtitle" : "body"}
          tone={labelTone ?? (variant === "outline" ? "value" : "primary")}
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
      {(value !== undefined || (variant === "metric" && status)) && (
        <View style={variant === "metric" ? styles.metricValue : styles.value}>
          {value !== undefined && (
            <View style={styles.value}>
              <Text variant={variant === "record" ? "heading" : variant === "metric" ? "body" : "value"} align="right">
                {value}
              </Text>
              {valueDetail && <Text variant="footnote" align="right">{valueDetail}</Text>}
            </View>
          )}
          {variant === "metric" && status && <StatusDot tone={status} />}
        </View>
      )}
      {trailing}
      {variant !== "outline" && variant !== "metric" && status && <StatusDot tone={status} />}
      {chevron && <Icon name="chevronRight" size={16} tone="muted" />}
    </>
  );

  const rowStyle = [
    styles.row,
    (detail || valueDetail) && styles.twoLine,
    variant === "record" && styles.record,
    variant === "choice" && styles.choice,
    variant === "outline" && styles.outline,
    variant === "control" && styles.control,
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
      <View style={styles.message}>
        <Text variant="caption" tone="error" accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      </View>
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
  dimmed: { opacity: 0.55 },
});
