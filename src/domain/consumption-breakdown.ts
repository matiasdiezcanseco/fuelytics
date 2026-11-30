import type { CompletedDrive } from "./drive";
import type { PeriodType } from "./summary";
import { consumptionFromLitresPer100Km, speedToKmh, type Units } from "./units";

export type ConsumptionDrive = Pick<CompletedDrive, "distanceKm" | "consumptionLitresPer100Km"> &
  Partial<Pick<CompletedDrive, "acOn" | "speedKmh">> & { recordedAt: Date };

function weightedFuelUse(drives: readonly ConsumptionDrive[]) {
  let distanceKm = 0;
  let weightedTotal = 0;
  for (const drive of drives) {
    distanceKm += drive.distanceKm;
    weightedTotal += drive.distanceKm * drive.consumptionLitresPer100Km;
  }
  return distanceKm > 0 ? weightedTotal / distanceKm : null;
}

function displayConsumption(fuelUse: number | null, unit: Units["consumption"]) {
  return fuelUse === null ? null : consumptionFromLitresPer100Km(fuelUse, unit);
}

export function summarizeAcComparison(drives: readonly ConsumptionDrive[], unit: Units["consumption"]) {
  const on = drives.filter((drive) => drive.acOn === true);
  const off = drives.filter((drive) => drive.acOn === false);
  const onFuelUse = weightedFuelUse(on);
  const offFuelUse = weightedFuelUse(off);
  return {
    on: { averageConsumption: displayConsumption(onFuelUse, unit), driveCount: on.length || null },
    off: { averageConsumption: displayConsumption(offFuelUse, unit), driveCount: off.length || null },
    relativeFuelUseChange: onFuelUse !== null && offFuelUse !== null && offFuelUse > 0
      ? (onFuelUse - offFuelUse) / offFuelUse
      : null,
  };
}

export function summarizeSpeedBands(drives: readonly ConsumptionDrive[], units: Units) {
  const [low, middle, high] = units.speed === "mph" ? [20, 40, 60] : [30, 60, 90];
  const lowKmh = speedToKmh(low, units.speed);
  const middleKmh = speedToKmh(middle, units.speed);
  const highKmh = speedToKmh(high, units.speed);
  const bands = [
    { min: null, max: low, drives: [] as ConsumptionDrive[] },
    { min: low, max: middle, drives: [] as ConsumptionDrive[] },
    { min: middle, max: high, drives: [] as ConsumptionDrive[] },
    { min: high, max: null, drives: [] as ConsumptionDrive[] },
  ];
  for (const drive of drives) {
    const { speedKmh } = drive;
    if (speedKmh === undefined) continue;
    if (speedKmh < lowKmh) bands[0].drives.push(drive);
    else if (speedKmh < middleKmh) bands[1].drives.push(drive);
    else if (speedKmh < highKmh) bands[2].drives.push(drive);
    else bands[3].drives.push(drive);
  }
  return bands.map(({ min, max, drives: bandDrives }) => ({
    min,
    max,
    averageConsumption: displayConsumption(weightedFuelUse(bandDrives), units.consumption),
  }));
}

export function summarizeTrend(
  drives: readonly ConsumptionDrive[],
  { start, end }: { start: Date; end: Date },
  periodType: PeriodType,
  unit: Units["consumption"],
) {
  const monthly = periodType === "year";
  const bucketFor = (date: Date) => monthly
    ? `${date.getMonth()}`
    : `${date.getMonth()}-${date.getDate()}`;
  const groups = new Map<string, ConsumptionDrive[]>();
  for (const drive of drives) {
    const bucket = bucketFor(drive.recordedAt);
    const group = groups.get(bucket);
    if (group) group.push(drive);
    else groups.set(bucket, [drive]);
  }

  const trend = [];
  const bucketStart = new Date(start);
  while (bucketStart < end) {
    trend.push({
      start: new Date(bucketStart),
      averageConsumption: displayConsumption(weightedFuelUse(groups.get(bucketFor(bucketStart)) ?? []), unit),
    });
    if (monthly) bucketStart.setMonth(bucketStart.getMonth() + 1);
    else bucketStart.setDate(bucketStart.getDate() + 1);
    bucketStart.setHours(0, 0, 0, 0);
  }
  return trend;
}
