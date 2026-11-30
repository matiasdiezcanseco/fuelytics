import { useState } from "react";
import { ActiveVehicleHeader } from "../../components/active-vehicle-header";
import { AddEntryButton } from "../../components/add-entry-button";
import { ConsumptionGauge } from "../../components/consumption-gauge";
import { AcComparison, SpeedBands } from "../../components/consumption-breakdown";
import { ConsumptionTrend } from "../../components/consumption-trend";
import { durationClock, formatLastDrive } from "../../components/drive-format";
import { SummarySpending } from "../../components/summary-spending";
import {
  Button, Fill, IconButton, Inline, LoadingIndicator, MetricTile, Reveal, Screen, SegmentedControl, Stack, Swap, Text,
} from "../../components/ui";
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

function periodLabel(type: PeriodType, start: Date, end: Date) {
  if (type === "year") return yearFormat.format(start);
  if (type === "month") return monthFormat.format(start);
  const lastDay = new Date(end.getTime() - 1);
  const firstDayFormat = start.getFullYear() === lastDay.getFullYear() ? dayFormat : dayYearFormat;
  return `${firstDayFormat.format(start)} – ${dayYearFormat.format(lastDay)}`;
}

export default function SummaryScreen() {
  const [periodType, setPeriodType] = useState<PeriodType>("month");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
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
        <AddEntryButton />
      </Inline>

      <Stack>
        <SegmentedControl
          options={periodOptions}
          value={periodType}
          onChange={(type) => {
            setDirection(0);
            setPeriodType(type);
          }}
          accessibilityLabel="Period type"
        />
        <Inline justify="between">
          <IconButton
            icon="chevronLeft"
            variant="ghost"
            accessibilityLabel={`Previous ${periodType}`}
            onPress={() => {
              setDirection(-1);
              setSelectedDate(new Date(start.getTime() - 1));
            }}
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
            onPress={() => {
              setDirection(1);
              setSelectedDate(end >= currentStart ? null : end);
            }}
          />
        </Inline>
      </Stack>

      {stats ? (
        <Swap swapKey={`${periodType}:${start.getTime()}`} direction={direction} gap="section">
          <Reveal>
            <ConsumptionGauge
              averageConsumption={stats.averageConsumption}
              consumptionRange={stats.consumptionRange}
              unit={displayUnits.consumption}
            />
          </Reveal>
          <Reveal index={1}>
            <Stack gap="medium">
              <Inline align="stretch">
                <MetricTile
                  label="Distance"
                  value={stats.distance === null ? "—" : readingFormat.format(stats.distance)}
                  unit={stats.distance === null ? undefined : displayUnits.distance}
                />
                <MetricTile
                  label="Driving time"
                  value={stats.durationMinutes === null ? "—" : durationClock(stats.durationMinutes)}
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
          </Reveal>
          <Reveal index={2}>
            {refuels.data ? (
              <SummarySpending spending={stats.spending} currency={currency} units={displayUnits} />
            ) : refuels.isError ? (
              <Button label="Retry loading Refuels" variant="secondary" onPress={() => void refuels.refetch()} />
            ) : (
              <LoadingIndicator accessibilityLabel="Loading Refuels" />
            )}
          </Reveal>
          <Reveal index={3}>
            <AcComparison comparison={stats.acComparison} unit={displayUnits.consumption} periodType={periodType} />
          </Reveal>
          <Reveal index={4}>
            <SpeedBands bands={stats.speedBands} units={displayUnits} />
          </Reveal>
          <Reveal index={5}>
            <ConsumptionTrend
              trend={stats.trend}
              averageConsumption={stats.averageConsumption}
              unit={displayUnits.consumption}
              periodType={periodType}
            />
          </Reveal>
        </Swap>
      ) : drives.isError ? (
        <Button label="Retry loading Drives" variant="secondary" onPress={() => void drives.refetch()} />
      ) : (
        <LoadingIndicator accessibilityLabel="Loading Drives" />
      )}
    </Screen>
  );
}
