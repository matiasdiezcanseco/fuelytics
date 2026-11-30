import type { RecordedEntry } from "./recorded-entry";
import {
  consumptionFromLitresPer100Km,
  consumptionToLitresPer100Km,
  distanceFromKm,
  distanceToKm,
  speedFromKmh,
  speedToKmh,
  type Units,
} from "./units";

export type DriveTripField = "distance" | "duration" | "speed";

export type DriveInput = {
  distance?: number;
  durationMinutes?: number;
  speed?: number;
  consumption?: number;
  acOn?: boolean;
};

type DriveTrip = {
  distanceKm: number;
  durationMinutes: number;
  speedKmh: number;
};

export type CompletedDrive = DriveTrip & {
  consumptionLitresPer100Km: number;
  acOn: boolean;
  calculatedField: DriveTripField | null;
};

export type Drive = CompletedDrive & RecordedEntry;

type DriveErrorField = DriveTripField | "trip" | "consumption" | "acOn";

const minUsualConsumption = 2;
const maxUsualConsumption = 40;
const maxUsualSpeedKmh = 200;
const warningNumberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

export function driveInputForEdit(drive: CompletedDrive, units: Units): DriveInput {
  return {
    distance: drive.calculatedField === "distance" ? undefined : distanceFromKm(drive.distanceKm, units.distance),
    durationMinutes: drive.calculatedField === "duration" ? undefined : drive.durationMinutes,
    speed: drive.calculatedField === "speed" ? undefined : speedFromKmh(drive.speedKmh, units.speed),
    consumption: consumptionFromLitresPer100Km(drive.consumptionLitresPer100Km, units.consumption) ?? undefined,
    acOn: drive.acOn,
  };
}

function isPositive(value: number | null | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function completeDrive(input: DriveInput, inputUnits: Units) {
  let distanceKm = input.distance === undefined ? undefined : distanceToKm(input.distance, inputUnits.distance);
  let { durationMinutes } = input;
  let speedKmh = input.speed === undefined ? undefined : speedToKmh(input.speed, inputUnits.speed);
  const consumptionLitresPer100Km = input.consumption === undefined
    ? null
    : consumptionToLitresPer100Km(input.consumption, inputUnits.consumption);
  const errors: Partial<Record<DriveErrorField, string>> = {};
  let calculatedField: DriveTripField | null = null;

  if (distanceKm === undefined && isPositive(durationMinutes) && isPositive(speedKmh)) {
    distanceKm = speedKmh * (durationMinutes / 60);
    calculatedField = "distance";
  } else if (durationMinutes === undefined && isPositive(distanceKm) && isPositive(speedKmh)) {
    durationMinutes = (distanceKm / speedKmh) * 60;
    calculatedField = "duration";
  } else if (speedKmh === undefined && isPositive(distanceKm) && isPositive(durationMinutes)) {
    speedKmh = distanceKm / (durationMinutes / 60);
    calculatedField = "speed";
  }

  if (distanceKm !== undefined && !isPositive(distanceKm)) {
    errors.distance = "Enter a distance greater than zero.";
  }
  if (durationMinutes !== undefined && !isPositive(durationMinutes)) {
    errors.duration = "Enter a driving time greater than zero.";
  }
  if (speedKmh !== undefined && !isPositive(speedKmh)) {
    errors.speed = "Enter an average speed greater than zero.";
  }
  if ([distanceKm, durationMinutes, speedKmh].filter(isPositive).length < 2) {
    errors.trip = "Enter at least two valid trip readings.";
  }
  if (!isPositive(consumptionLitresPer100Km)) {
    errors.consumption = input.consumption === undefined
      ? "Enter the consumption shown by the car."
      : "Enter a consumption greater than zero.";
  }
  if (input.acOn === undefined) errors.acOn = "Choose whether the AC was on or off.";

  const warnings: Partial<Record<"consumption" | "speed", string>> = {};
  if (isPositive(consumptionLitresPer100Km) &&
    (consumptionLitresPer100Km < minUsualConsumption || consumptionLitresPer100Km > maxUsualConsumption)) {
    const unit = inputUnits.consumption;
    const first = consumptionFromLitresPer100Km(minUsualConsumption, unit) ?? minUsualConsumption;
    const second = consumptionFromLitresPer100Km(maxUsualConsumption, unit) ?? maxUsualConsumption;
    const lower = warningNumberFormat.format(Math.min(first, second));
    const upper = warningNumberFormat.format(Math.max(first, second));
    warnings.consumption = `Consumption is outside the usual range of ${lower} to ${upper} ${unit}.`;
  }
  if (isPositive(speedKmh) && speedKmh > maxUsualSpeedKmh) {
    const limit = warningNumberFormat.format(speedFromKmh(maxUsualSpeedKmh, inputUnits.speed));
    warnings.speed = `Average speed is above ${limit} ${inputUnits.speed}.`;
  }

  const drive: CompletedDrive | null =
    isPositive(distanceKm) && isPositive(durationMinutes) && isPositive(speedKmh) &&
    isPositive(consumptionLitresPer100Km) && input.acOn !== undefined
      ? {
          distanceKm,
          durationMinutes,
          speedKmh,
          consumptionLitresPer100Km,
          acOn: input.acOn,
          calculatedField,
        }
      : null;

  const trip: Partial<DriveTrip> = {
    distanceKm: isPositive(distanceKm) ? distanceKm : undefined,
    durationMinutes: isPositive(durationMinutes) ? durationMinutes : undefined,
    speedKmh: isPositive(speedKmh) ? speedKmh : undefined,
  };
  const fuelUsed = isPositive(distanceKm) && isPositive(consumptionLitresPer100Km)
    ? distanceKm * (consumptionLitresPer100Km / 100)
    : null;

  return {
    drive,
    trip,
    calculatedField,
    errors,
    warnings,
    fuelUsedLitres: isPositive(fuelUsed) ? fuelUsed : null,
  };
}
