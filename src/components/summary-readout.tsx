import { Text, View } from "react-native";

export function SummaryReadout({
  label,
  value,
  unit,
  compact = false,
}: {
  label: string;
  value: string;
  unit?: string;
  compact?: boolean;
}) {
  return (
    <View className="flex-1 gap-[2px] bg-panel px-[18px] py-[16px] dark:bg-panel-dark">
      <View className="flex-row flex-wrap items-baseline gap-x-[5px]">
        <Text
          className={`font-app-readout-semibold text-primary dark:text-primary-dark ${compact ? "text-[26px] leading-[36px]" : "text-[30px] leading-[42px]"}`}
          style={{ fontVariant: ["tabular-nums"], includeFontPadding: false }}
        >
          {value}
        </Text>
        {unit && value !== "—" && (
          <Text className="font-app-body text-[14px] text-secondary dark:text-secondary-dark">{unit}</Text>
        )}
      </View>
      <Text
        className="font-app-body text-[14px] leading-[20px] text-secondary dark:text-secondary-dark"
        style={{ includeFontPadding: false }}
      >
        {label}
      </Text>
    </View>
  );
}
