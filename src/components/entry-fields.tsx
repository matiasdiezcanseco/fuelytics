import type { PropsWithChildren } from "react";
import { Text, View } from "react-native";
import { parseDecimal } from "../domain";
import { useAppTheme } from "../theme";
import { LineIcon } from "./flow-controls";

const labelClass = "font-app-medium text-sm text-strong-muted dark:text-strong-muted-dark";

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
