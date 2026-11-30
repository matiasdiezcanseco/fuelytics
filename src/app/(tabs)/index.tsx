import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AddEntryButton } from "../../components/add-entry-button";
import { ConsumptionGauge } from "../../components/consumption-gauge";
import { AcComparison, SpeedBands } from "../../components/consumption-breakdown";
import { ConsumptionTrend } from "../../components/consumption-trend";
import { FlowButton, LineIcon } from "../../components/flow-controls";
import { getPeriodBounds, summarize, type PeriodType } from "../../domain";
import { useAppStore } from "../../state/app-store";
import { useDrivesQuery } from "../../state/drive-queries";
import { useAppTheme } from "../../theme";

const periodOptions = [
  { type: "week", label: "Week" },
  { type: "month", label: "Month" },
  { type: "year", label: "Year" },
] as const;
const yearFormat = new Intl.DateTimeFormat(undefined, { year: "numeric" });
const monthFormat = new Intl.DateTimeFormat(undefined, { month: "long", year: "numeric" });
const dayFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const dayYearFormat = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });
const readingFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const paddedMinutesFormat = new Intl.NumberFormat(undefined, { minimumIntegerDigits: 2, useGrouping: false });

function periodLabel(type: PeriodType, start: Date, end: Date) {
  if (type === "year") return yearFormat.format(start);
  if (type === "month") return monthFormat.format(start);
  const lastDay = new Date(end.getTime() - 1);
  const firstDayFormat = start.getFullYear() === lastDay.getFullYear() ? dayFormat : dayYearFormat;
  return `${firstDayFormat.format(start)} – ${dayYearFormat.format(lastDay)}`;
}

function formatDuration(durationMinutes: number) {
  const minutes = Math.round(durationMinutes);
  return `${Math.floor(minutes / 60).toLocaleString()}:${paddedMinutesFormat.format(minutes % 60)}`;
}

function Readout({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <View className="flex-1 gap-[2px] bg-panel px-[18px] py-[16px] dark:bg-panel-dark">
      <View className="flex-row flex-wrap items-baseline gap-x-[5px]">
        <Text
          className="font-app-readout-semibold text-[30px] leading-[42px] text-primary dark:text-primary-dark"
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

export default function SummaryScreen() {
  const [periodType, setPeriodType] = useState<PeriodType>("month");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const vehicleId = useAppStore((state) => state.activeVehicleId);
  const displayUnits = useAppStore((state) => state.displayUnits);
  const drives = useDrivesQuery(vehicleId);
  const { colors } = useAppTheme();

  const now = new Date();
  const anchorDate = selectedDate ?? now;
  const { start, end } = getPeriodBounds(periodType, anchorDate);
  const currentStart = getPeriodBounds(periodType, now).start;
  const canGoNext = start < currentStart;
  const stats = drives.data && summarize(drives.data, [], { periodType, anchorDate, displayUnits });

  return (
    <SafeAreaView edges={["left", "right"]} className="flex-1 bg-background dark:bg-background-dark">
      <ScrollView contentContainerStyle={{ gap: 28, paddingTop: 28, paddingHorizontal: 20, paddingBottom: 92 }}>
        <View className="gap-[12px]">
          <View accessibilityRole="radiogroup" accessibilityLabel="Period type" className="flex-row gap-[4px] rounded-[14px] bg-surface p-[4px] dark:bg-surface-dark">
            {periodOptions.map(({ type, label }) => {
              const selected = type === periodType;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  hitSlop={{ top: 2, bottom: 2 }}
                  onPress={() => setPeriodType(type)}
                  className={`min-h-[40px] flex-1 items-center justify-center rounded-[10px] ${selected ? "bg-raised dark:bg-raised-dark" : ""}`}
                >
                  <Text className={`text-base ${selected ? "font-app-semibold text-primary dark:text-primary-dark" : "font-app-medium text-secondary dark:text-secondary-dark"}`}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View className="flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Previous ${periodType}`}
              className="h-[44px] w-[44px] items-center justify-center"
              onPress={() => setSelectedDate(new Date(start.getTime() - 1))}
            >
              <LineIcon size={22} color={colors.primary} path="M15 18l-6-6 6-6" strokeWidth={2} />
            </Pressable>
            <Text accessibilityRole="header" className="flex-1 text-center font-app-semibold text-[18px] text-primary dark:text-primary-dark">
              {periodLabel(periodType, start, end)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next ${periodType}`}
              accessibilityState={{ disabled: !canGoNext }}
              disabled={!canGoNext}
              className="h-[44px] w-[44px] items-center justify-center"
              style={{ opacity: canGoNext ? 1 : 0.4 }}
              onPress={() => setSelectedDate(end >= currentStart ? null : end)}
            >
              <LineIcon size={22} color={colors.primary} path="M9 18l6-6-6-6" strokeWidth={2} />
            </Pressable>
          </View>
        </View>

        {stats ? (
          <>
            <ConsumptionGauge
              averageConsumption={stats.averageConsumption}
              consumptionRange={stats.consumptionRange}
              unit={displayUnits.consumption}
            />
            <View className="gap-px overflow-hidden rounded-[16px] border border-border bg-border dark:border-border-dark dark:bg-border-dark">
              <View className="flex-row gap-px">
                <Readout label="Distance" value={stats.distance === null ? "—" : readingFormat.format(stats.distance)} unit={displayUnits.distance} />
                <Readout label="Driving time" value={stats.durationMinutes === null ? "—" : formatDuration(stats.durationMinutes)} unit="h" />
              </View>
              <View className="flex-row gap-px">
                <Readout label="Drives" value={stats.driveCount === null ? "—" : stats.driveCount.toLocaleString()} />
                <Readout label="Fuel used" value={stats.fuelUsed === null ? "—" : readingFormat.format(stats.fuelUsed)} unit={displayUnits.volume} />
              </View>
            </View>
            <AcComparison comparison={stats.acComparison} unit={displayUnits.consumption} periodType={periodType} />
            <SpeedBands bands={stats.speedBands} units={displayUnits} />
            <ConsumptionTrend
              trend={stats.trend}
              averageConsumption={stats.averageConsumption}
              unit={displayUnits.consumption}
              periodType={periodType}
            />
          </>
        ) : drives.isError ? (
          <FlowButton label="Retry loading Drives" variant="outline" onPress={() => void drives.refetch()} />
        ) : (
          <ActivityIndicator accessibilityLabel="Loading Drives" color={colors.accent} />
        )}
      </ScrollView>
      <AddEntryButton />
    </SafeAreaView>
  );
}
