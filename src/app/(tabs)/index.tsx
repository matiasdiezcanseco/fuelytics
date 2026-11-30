import { useState } from "react";
import { ActiveVehicleHeader } from "../../components/active-vehicle-header";
import { AddEntryButton } from "../../components/add-entry-button";
import { ConsumptionGauge } from "../../components/consumption-gauge";
import { AcComparison, SpeedBands } from "../../components/consumption-breakdown";
import { ConsumptionTrend } from "../../components/consumption-trend";
import { formatLastDrive } from "../../components/summary-presentation";
import { SummarySpending } from "../../components/summary-spending";
import { Button, Fill, IconButton, Inline, LoadingIndicator, MetricTile, Screen, SegmentedControl, Stack, Text } from "../../components/ui";
import { getPeriodBounds, summarize, type PeriodType } from "../../domain";
import { useAppStore } from "../../state/app-store";
import { useDrivesQuery } from "../../state/drive-queries";
import { useRefuelsQuery } from "../../state/refuel-queries";

const periodOptions = [
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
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

export default function SummaryScreen() {
  const [periodType, setPeriodType] = useState<PeriodType>("month");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const vehicleId = useAppStore((state) => state.activeVehicleId);
  const displayUnits = useAppStore((state) => state.displayUnits);
  const currency = useAppStore((state) => state.currency);
  const drives = useDrivesQuery(vehicleId);
  const refuels = useRefuelsQuery(vehicleId);

  const now = new Date();
  const anchorDate = selectedDate ?? now;
  const { start, end } = getPeriodBounds(periodType, anchorDate);
  const currentStart = getPeriodBounds(periodType, now).start;
  const canGoNext = start < currentStart;
  const stats = drives.data && summarize(drives.data, refuels.data ?? [], { periodType, anchorDate, displayUnits });

  return (
    <Screen safeArea="tab">
      <Inline align="start" justify="between" gap="normal">
        <ActiveVehicleHeader detail={formatLastDrive(drives.data?.[0]?.recordedAt, now)} />
        <AddEntryButton variant="inline" />
      </Inline>

      <Stack>
        <SegmentedControl options={periodOptions} value={periodType} onChange={setPeriodType} accessibilityLabel="Period type" />
        <Inline justify="between">
          <IconButton
            icon="chevronLeft"
            variant="ghost"
            accessibilityLabel={`Previous ${periodType}`}
            onPress={() => setSelectedDate(new Date(start.getTime() - 1))}
          />
          <Fill>
            <Text accessibilityRole="header" variant="subtitle" align="center">
              {periodLabel(periodType, start, end)}
            </Text>
          </Fill>
          <IconButton
            icon="chevronRight"
            variant="ghost"
            accessibilityLabel={`Next ${periodType}`}
            disabled={!canGoNext}
            onPress={() => setSelectedDate(end >= currentStart ? null : end)}
          />
        </Inline>
      </Stack>

      {stats ? (
        <>
          <ConsumptionGauge
            averageConsumption={stats.averageConsumption}
            consumptionRange={stats.consumptionRange}
            unit={displayUnits.consumption}
          />
          <Stack gap="medium">
            <Inline align="stretch">
              <MetricTile
                label="Distance"
                value={stats.distance === null ? "—" : readingFormat.format(stats.distance)}
                unit={stats.distance === null ? undefined : displayUnits.distance}
              />
              <MetricTile
                label="Driving time"
                value={stats.durationMinutes === null ? "—" : formatDuration(stats.durationMinutes)}
                unit={stats.durationMinutes === null ? undefined : "h"}
              />
            </Inline>
            <Inline align="stretch">
              <MetricTile label="Drives" value={stats.driveCount?.toLocaleString() ?? "—"} />
              <MetricTile
                label="Fuel used"
                value={stats.fuelUsed === null ? "—" : readingFormat.format(stats.fuelUsed)}
                unit={stats.fuelUsed === null ? undefined : displayUnits.volume}
              />
            </Inline>
          </Stack>
          {refuels.data ? (
            <SummarySpending spending={stats.spending} currency={currency} units={displayUnits} />
          ) : refuels.isError ? (
            <Button label="Retry loading Refuels" variant="secondary" onPress={() => void refuels.refetch()} />
          ) : (
            <LoadingIndicator accessibilityLabel="Loading Refuels" />
          )}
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
        <Button label="Retry loading Drives" variant="secondary" onPress={() => void drives.refetch()} />
      ) : (
        <LoadingIndicator accessibilityLabel="Loading Drives" />
      )}
    </Screen>
  );
}
