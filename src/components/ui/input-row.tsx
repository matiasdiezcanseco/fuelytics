import { StyleSheet, TextInput, View, type TextInputProps } from "react-native";
import { colors, space } from "../../theme";
import { UnitChip, type UnitChipProps } from "./controls";
import { inputAccessibilityLabel } from "./field-accessibility";
import Animated from "react-native-reanimated";
import { dropIn, useMotion } from "./motion";
import { Icon } from "./icon";
import { Text, textVariants } from "./text";

export type InputField = Pick<TextInputProps,
  "accessibilityLabel" | "autoCapitalize" | "inputMode" | "maxLength" | "onBlur" | "onFocus" |
  "onSubmitEditing" | "placeholder" | "returnKeyType" | "selectTextOnFocus" | "value"
> & {
  onChangeText: (text: string) => void;
  size?: "short" | "regular" | "wide" | "name";
  suffix?: string;
};

type InputRowProps = {
  label: string;
  prefix?: string;
  unit?: Omit<UnitChipProps, "disabled">;
  calculated?: boolean;
  error?: string;
  warning?: string;
  disabled?: boolean;
  divider?: boolean;
} & ({ field: InputField; fields?: never } | {
  field?: never;
  fields: readonly [InputField & { accessibilityLabel: string }, InputField & { accessibilityLabel: string }];
});

export function InputRow({
  label, field, fields, prefix, unit, calculated = false, error, warning, disabled, divider,
}: InputRowProps) {
  const messageIn = useMotion(dropIn);
  return (
    <View style={divider && styles.divided}>
      <View style={[styles.row, calculated && styles.calculatedRow]}>
        <View style={styles.label}>
          <Text>{label}</Text>
          {calculated && (
            <View style={styles.calculated}>
              <Icon name="calculated" size={13} tone="good" />
              <Text variant="caption">Calculated</Text>
            </View>
          )}
        </View>
        {prefix && <Text tone="secondary">{prefix}</Text>}
        <View style={[
          styles.fields,
          field?.size === "name" && styles.name,
          calculated && styles.calculatedFields,
        ]}>
          {(fields ?? [field]).map((entry, index) => {
            const { size = fields ? "short" : "regular", suffix, accessibilityLabel, ...inputProps } = entry;
            return (
              <View key={index} style={[styles.field, size === "name" && styles.name]}>
                <TextInput
                  autoCapitalize="none"
                  inputMode="decimal"
                  placeholderTextColor={calculated ? colors["strong-muted"] : colors.tertiary}
                  selectionColor={colors["strong-muted"]}
                  selectTextOnFocus
                  accessibilityLabel={inputAccessibilityLabel(accessibilityLabel ?? label, inputProps.value, inputProps.placeholder, calculated)}
                  {...inputProps}
                  editable={!disabled}
                  style={[
                    styles.input,
                    inputSizes[size],
                    calculated && styles.calculatedInput,
                    error && styles.invalidInput,
                  ]}
                />
                {suffix && <Text variant="caption">{suffix}</Text>}
              </View>
            );
          })}
        </View>
        {unit && <UnitChip {...unit} unitName={unit.unitName ?? `${label} unit`} disabled={disabled} />}
      </View>
      {(error || warning) && (
        <Animated.View entering={messageIn} style={styles.messages}>
          {warning && <Text variant="caption" tone="warning" accessibilityLiveRegion="polite">{warning}</Text>}
          {error && <Text variant="caption" tone="error" accessibilityRole="alert" accessibilityLiveRegion="polite">{error}</Text>}
        </Animated.View>
      )}
    </View>
  );
}

const inputSizes = StyleSheet.create({
  short: { width: 34 },
  regular: { width: 96 },
  wide: { width: 110 },
  name: { flex: 1, minWidth: 0, fontSize: textVariants.body.fontSize },
});

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64, paddingVertical: 6 },
  calculatedRow: { minHeight: 72 },
  divided: { borderBottomWidth: 1, borderBottomColor: colors.border },
  label: { flex: 1 },
  calculated: { flexDirection: "row", alignItems: "center", gap: 5 },
  fields: { flexDirection: "row", gap: 6, flexShrink: 1 },
  name: { flex: 1 },
  field: { flexDirection: "row", alignItems: "baseline", gap: 6, flexShrink: 1 },
  calculatedFields: { borderBottomWidth: 1, borderStyle: "dashed", borderColor: colors["neutral-bar"] },
  input: {
    flexShrink: 1,
    minHeight: space.touch,
    paddingHorizontal: 0,
    paddingVertical: 4,
    fontFamily: textVariants.input.fontFamily,
    fontVariant: ["tabular-nums"],
    fontSize: textVariants.input.fontSize,
    color: colors.primary,
    textAlign: "right",
  },
  calculatedInput: { color: colors["strong-muted"] },
  invalidInput: { color: colors.destructive },
  messages: { gap: 4, paddingBottom: 10 },
});
