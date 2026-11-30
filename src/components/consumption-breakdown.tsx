import { Text, View } from "react-native";
import type { DrivingSummary, PeriodType, Units } from "../domain";
import { useAppTheme } from "../theme";
import { LineIcon } from "./flow-controls";

const readingFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const percentFormat = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });
const snowflake = "M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7";

function DataBar({ value, scale, color }: { value: number | null; scale: number; color: string }) {
  return (
    <View className="h-[8px] flex-1 rounded-full bg-track dark:bg-track-dark">
      {value !== null && (
        <View className="h-full rounded-full" style={{ backgroundColor: color, width: `${value / scale * 100}%` }} />
      )}
    </View>
  );
}

export function AcComparison({
  comparison,
  unit,
  periodType,
}: {
  comparison: DrivingSummary["acComparison"];
  unit: Units["consumption"];
  periodType: PeriodType;
}) {
  const { colors } = useAppTheme();
  const { on, off, relativeFuelUseChange } = comparison;
  const scale = Math.max(1, on.averageConsumption ?? 0, off.averageConsumption ?? 0) / 0.9;
  const rows = [
    { label: "AC on", icon: snowflake, color: colors["ac-on"], ...on },
    { label: "AC off", icon: `${snowflake}M3 3l18 18`, color: colors["strong-muted"], ...off },
  ];
  let comparisonText: string | null = null;
  if (relativeFuelUseChange !== null && on.averageConsumption !== null && off.averageConsumption !== null) {
    const metric = unit === "L/100 km";
    const difference = Math.abs(on.averageConsumption - off.averageConsumption);
    if (metric ? difference < 0.05 : Math.abs(relativeFuelUseChange) < 0.0005) {
      comparisonText = `Driving used about the same fuel per distance with AC on and off this ${periodType}.`;
    } else {
      const amount = metric
        ? `${readingFormat.format(difference)} ${unit}`
        : percentFormat.format(Math.abs(relativeFuelUseChange));
      const direction = relativeFuelUseChange > 0 ? "more" : "less";
      const perDistance = metric ? "" : " per distance";
      comparisonText = `Driving with the AC on used ${amount} ${direction} fuel${perDistance} this ${periodType}.`;
    }
  }

  return (
    <View className="gap-[14px]">
      <Text accessibilityRole="header" className="font-app-semibold text-[18px] text-primary dark:text-primary-dark">AC on vs off</Text>
      {rows.map(({ label, icon, color, averageConsumption, driveCount }) => (
        <View key={label} className="gap-[6px]">
          <View className="flex-row flex-wrap items-baseline justify-between gap-x-[8px]">
            <View className="flex-row items-center gap-[8px]">
              <LineIcon size={18} color={color} path={icon} />
              <Text className="font-app-medium text-base text-primary dark:text-primary-dark">{label}</Text>
              <Text className="font-app-body text-[14px] text-secondary dark:text-secondary-dark">
                {driveCount === null ? "—" : `${driveCount.toLocaleString()} ${driveCount === 1 ? "drive" : "drives"}`}
              </Text>
            </View>
            <View className="flex-row items-baseline gap-[4px]">
              <Text
                className="font-app-readout-semibold text-[20px] text-primary dark:text-primary-dark"
                style={{ fontVariant: ["tabular-nums"] }}
              >
                {averageConsumption === null ? "—" : readingFormat.format(averageConsumption)}
              </Text>
              {averageConsumption !== null && (
                <Text className="font-app-body text-[13px] text-secondary dark:text-secondary-dark">{unit}</Text>
              )}
            </View>
          </View>
          <View className="flex-row">
            <DataBar value={averageConsumption} scale={scale} color={color} />
          </View>
        </View>
      ))}
      {comparisonText && (
        <Text className="font-app-body text-[14px] leading-[20px] text-secondary dark:text-secondary-dark">{comparisonText}</Text>
      )}
    </View>
  );
}

function speedBandLabel(min: number | null, max: number | null) {
  if (min === null) return `Under ${max?.toLocaleString()}`;
  if (max === null) return `${min.toLocaleString()}+`;
  return `${min.toLocaleString()} to ${max.toLocaleString()}`;
}

export function SpeedBands({
  bands,
  units,
}: {
  bands: DrivingSummary["speedBands"];
  units: Units;
}) {
  const { colors } = useAppTheme();
  const scale = Math.max(1, ...bands.map((band) => band.averageConsumption ?? 0)) / 0.9;
  const readings = bands.flatMap(({ averageConsumption }) => averageConsumption === null ? [] : [averageConsumption]);
  const bestReading = units.consumption === "L/100 km" ? Math.min(...readings) : Math.max(...readings);
  const bestBands = bands.filter((band) => band.averageConsumption === bestReading);
  const bestLabels = bestBands.map(({ min, max }) => speedBandLabel(min, max).toLowerCase());
  const bestDescription = bestLabels.length > 0
    ? ` You were most efficient in the ${bestLabels.join(" and ")} ${units.speed} ${bestLabels.length === 1 ? "band" : "bands"}.`
    : "";

  return (
    <View className="gap-[14px]">
      <Text accessibilityRole="header" className="font-app-semibold text-[18px] text-primary dark:text-primary-dark">By average speed</Text>
      {bands.map(({ min, max, averageConsumption }) => {
        const best = averageConsumption === bestReading;
        return (
          <View key={min ?? "under"} className="flex-row items-center gap-[12px]">
            <Text className={`w-[96px] text-[15px] ${best ? "font-app-medium text-primary dark:text-primary-dark" : "font-app-body text-secondary dark:text-secondary-dark"}`}>
              {speedBandLabel(min, max)}
            </Text>
            <DataBar value={averageConsumption} scale={scale} color={best ? colors.accent : colors["neutral-bar"]} />
            <Text
              className="min-w-[40px] text-right font-app-readout-semibold text-base"
              style={{ color: best ? colors.accent : colors.primary, fontVariant: ["tabular-nums"] }}
            >
              {averageConsumption === null ? "—" : readingFormat.format(averageConsumption)}
            </Text>
          </View>
        );
      })}
      <Text className="font-app-body text-[14px] leading-[20px] text-secondary dark:text-secondary-dark">
        {units.speed}, consumption in {units.consumption}.{bestDescription}
      </Text>
    </View>
  );
}
