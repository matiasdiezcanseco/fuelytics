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

// Most Drives are city and suburban trips, so the bands are finest below 60 km/h
// (40 mph) and everything faster shares one open-ended band.
const speedBandLimits = { "km/h": [15, 30, 45, 60], mph: [10, 20, 30, 40] } as const;

export function summarizeSpeedBands(drives: readonly ConsumptionDrive[], units: Units) {
  const limits = speedBandLimits[units.speed];
  const limitsKmh = limits.map((limit) => speedToKmh(limit, units.speed));
  const bands = [null, ...limits].map((min, index) => ({
    min,
    max: limits[index] ?? null,
    drives: [] as ConsumptionDrive[],
  }));
  for (const drive of drives) {
    const { speedKmh } = drive;
    if (speedKmh === undefined) continue;
    const index = limitsKmh.findIndex((limitKmh) => speedKmh < limitKmh);
    bands[index === -1 ? limits.length : index].drives.push(drive);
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
