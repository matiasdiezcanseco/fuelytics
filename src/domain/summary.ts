import { summarizeAcComparison, summarizeSpeedBands, summarizeTrend, type ConsumptionDrive } from "./consumption-breakdown";
import type { CompletedDrive } from "./drive";
import { summarizeSpending, type SpendingSummary, type SummaryRefuel } from "./summary-spending";
import { consumptionFromLitresPer100Km, distanceFromKm, volumeFromLitres, type Units } from "./units";

export type PeriodType = "week" | "month" | "year";

type SummaryDrive = ConsumptionDrive & Pick<CompletedDrive, "durationMinutes">;

type SummaryOptions = {
  periodType: PeriodType;
  anchorDate: Date;
  displayUnits: Units;
};

export type DrivingSummary = {
  acComparison: ReturnType<typeof summarizeAcComparison>;
  speedBands: ReturnType<typeof summarizeSpeedBands>;
  trend: ReturnType<typeof summarizeTrend>;
  distance: number | null;
  durationMinutes: number | null;
  driveCount: number | null;
  fuelUsed: number | null;
  averageConsumption: number | null;
  consumptionRange: { min: number; max: number } | null;
};

export type Summary = DrivingSummary & { spending: SpendingSummary };
export type { SpendingSummary } from "./summary-spending";

/** Returns the local Period's inclusive start and exclusive end. */
export function getPeriodBounds(periodType: PeriodType, anchorDate: Date) {
  const start = new Date(anchorDate);
  if (periodType === "week") {
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
  } else if (periodType === "month") {
    start.setDate(1);
  } else {
    start.setMonth(0, 1);
  }
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  if (periodType === "week") end.setDate(end.getDate() + 7);
  else if (periodType === "month") end.setMonth(end.getMonth() + 1);
  else end.setFullYear(end.getFullYear() + 1);
  end.setHours(0, 0, 0, 0);
  return { start, end };
}

export function summarize(
  drives: readonly SummaryDrive[],
  refuels: readonly SummaryRefuel[],
  options: SummaryOptions,
): Summary {
  const { start, end } = getPeriodBounds(options.periodType, options.anchorDate);
  const periodDrives = drives.filter(({ recordedAt }) => recordedAt >= start && recordedAt < end);
  const periodRefuels = refuels.filter(({ recordedAt }) => recordedAt >= start && recordedAt < end);
  const acComparison = summarizeAcComparison(periodDrives, options.displayUnits.consumption);
  const speedBands = summarizeSpeedBands(periodDrives, options.displayUnits);
  const trend = summarizeTrend(periodDrives, { start, end }, options.periodType, options.displayUnits.consumption);
  const driveCount = periodDrives.length;

  let distanceKm = 0;
  let durationMinutes = 0;
  let fuelUsedLitres = 0;
  let minConsumption = Infinity;
  let maxConsumption = -Infinity;

  for (const drive of periodDrives) {
    distanceKm += drive.distanceKm;
    durationMinutes += drive.durationMinutes;
    fuelUsedLitres += drive.distanceKm * (drive.consumptionLitresPer100Km / 100);
    minConsumption = Math.min(minConsumption, drive.consumptionLitresPer100Km);
    maxConsumption = Math.max(maxConsumption, drive.consumptionLitresPer100Km);
  }

  const units = options.displayUnits;
  const distance = distanceFromKm(distanceKm, units.distance);
  const pricedDrives = periodDrives.map((drive) => ({
    recordedAt: drive.recordedAt,
    fuelUsedLitres: drive.distanceKm * (drive.consumptionLitresPer100Km / 100),
  }));
  const spending = summarizeSpending(periodRefuels, { distance, drives: pricedDrives, allRefuels: refuels }, units.volume);
  if (driveCount === 0) {
    return {
      acComparison,
      speedBands,
      trend,
      distance: null,
      durationMinutes: null,
      driveCount: null,
      fuelUsed: null,
      averageConsumption: null,
      consumptionRange: null,
      spending,
    };
  }

  const best = consumptionFromLitresPer100Km(minConsumption, units.consumption);
  const worst = consumptionFromLitresPer100Km(maxConsumption, units.consumption);
  return {
    acComparison,
    speedBands,
    trend,
    distance,
    durationMinutes,
    driveCount,
    fuelUsed: volumeFromLitres(fuelUsedLitres, units.volume),
    averageConsumption: consumptionFromLitresPer100Km((fuelUsedLitres / distanceKm) * 100, units.consumption),
    consumptionRange: best === null || worst === null
      ? null
      : { min: Math.min(best, worst), max: Math.max(best, worst) },
    spending,
  };
}
