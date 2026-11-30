import type { PropsWithChildren } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { parseDecimal } from "../domain";
import { useAppTheme } from "../theme";
import { LineIcon } from "./flow-controls";

const labelClass = "font-app-medium text-sm text-strong-muted dark:text-strong-muted-dark";
const fieldClass = "min-h-[54px] flex-1 flex-row items-center rounded-[12px] border px-[14px]";

const draftReadingFormat = new Intl.NumberFormat(undefined, {
  useGrouping: false,
  numberingSystem: "latn",
  maximumSignificantDigits: 8,
});

export function formatDraftReading(value?: number) {
  return value === undefined ? "" : draftReadingFormat.format(value);
}

export function readDraftReading(value: string, original?: number) {
  if (value.trim() === "") return undefined;
  // Keep the stored precision when the user leaves a prefilled reading alone.
  if (original !== undefined && value === formatDraftReading(original)) return original;
  return parseDecimal(value) ?? NaN;
}

export function EntryField({
  label,
  calculatedFrom,
  calculated = Boolean(calculatedFrom),
  error,
  children,
}: PropsWithChildren<{
  label: string;
  calculated?: boolean;
  calculatedFrom?: string;
  error?: string;
}>) {
  const { colors } = useAppTheme();
  return (
    <View className="gap-[6px]">
      <View className="flex-row flex-wrap items-center justify-between gap-[6px]">
        <Text className={labelClass}>{label}</Text>
        {calculated && (
          <View className="flex-row items-center gap-[5px]">
            <LineIcon path="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4" color={colors.accent} size={14} />
            <Text className="font-app-semibold text-[13px] text-accent dark:text-accent-dark">Calculated</Text>
          </View>
        )}
      </View>
      {children}
      {calculatedFrom && (
        <Text className="font-app-body text-[13px] text-secondary dark:text-secondary-dark">
          From {calculatedFrom}. Type over it to use your trip computer’s value.
        </Text>
      )}
      {error && <EntryMessage message={error} />}
    </View>
  );
}

export function EntryReading({
  label,
  value,
  onChange,
  calculated,
  prefix,
  suffix,
  onSurface = false,
  editable,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  calculated?: string;
  prefix?: string;
  suffix?: string;
  onSurface?: boolean;
  editable: boolean;
}) {
  const { colors } = useAppTheme();
  const background = onSurface ? "bg-surface dark:bg-surface-dark" : "bg-background dark:bg-background-dark";
  const appearance = calculated === undefined
    ? `border-control-border dark:border-control-border-dark ${background}`
    : "border-dashed border-calculated-border bg-calculated-fill dark:border-calculated-border-dark dark:bg-calculated-fill-dark";

  return (
    <View className={`${fieldClass} ${appearance}`}>
      {prefix && (
        <Text className="mr-[10px] font-app-body text-[18px] text-secondary dark:text-secondary-dark">{prefix}</Text>
      )}
      <TextInput
        accessibilityLabel={calculated === undefined ? label : `${label}, calculated ${calculated}`}
        className="flex-1 p-0 font-app-readout-semibold text-[24px] tabular-nums text-primary dark:text-primary-dark"
        editable={editable}
        inputMode={suffix ? "numeric" : "decimal"}
        onChangeText={onChange}
        placeholder={calculated ?? "—"}
        placeholderTextColor={calculated === undefined ? colors.tertiary : colors.calculated}
        selectTextOnFocus
        value={value}
      />
      {suffix && (
        <Text className="ml-[8px] font-app-body text-base text-secondary dark:text-secondary-dark">{suffix}</Text>
      )}
    </View>
  );
}

export function EntryUnitToggle<Unit extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: readonly Unit[];
  value: Unit;
  onChange: (unit: Unit) => void;
  disabled: boolean;
}) {
  return (
    <View className="flex-row items-center gap-[2px] rounded-[12px] border border-control-border bg-background p-[3px] dark:border-control-border-dark dark:bg-background-dark">
      {options.map((unit) => (
        <Pressable
          key={unit}
          accessibilityRole="radio"
          accessibilityLabel={`${label}, ${unit}`}
          accessibilityState={{ checked: value === unit, disabled }}
          disabled={disabled}
          onPress={() => onChange(unit)}
          className={`min-h-[44px] min-w-[46px] items-center justify-center rounded-[9px] px-[4px] ${
            value === unit ? "bg-raised dark:bg-raised-dark" : ""
          }`}
        >
          <Text className={value === unit
            ? "font-app-semibold text-sm text-primary dark:text-primary-dark"
            : "font-app-medium text-sm text-secondary dark:text-secondary-dark"}>
            {unit}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export function EntryMessage({ message, warning = false }: { message: string; warning?: boolean }) {
  return (
    <Text
      accessibilityRole={warning ? undefined : "alert"}
      className={`font-app-medium text-sm ${
        warning
          ? "rounded-[12px] bg-warning-fill px-[12px] py-[10px] text-warning-text dark:bg-warning-fill-dark dark:text-warning-text-dark"
          : "text-destructive dark:text-destructive-dark"
      }`}
    >
      {message}
    </Text>
  );
}
