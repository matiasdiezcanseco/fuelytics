import type { Drive } from "./drive";
import type { Refuel } from "./refuel";
import type { Settings } from "./settings";
import { consumptionUnits, type Units } from "./units";
import type { Vehicle } from "./vehicle";

export type BackupData = {
  vehicles: Vehicle[];
  drives: Drive[];
  refuels: Refuel[];
  settings: Settings;
};

export type BackupCounts = Record<"vehicles" | "drives" | "refuels", number>;

const VERSION = 1;
type Backup = BackupData & { version: typeof VERSION; exportedAt: Date };
const timestampKeys = new Set(["exportedAt", "recordedAt", "createdAt", "updatedAt"]);

type Check<T> = (value: unknown) => value is T;

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" &&
    !Array.isArray(value) && !(value instanceof Date);
}

function recordOf<T extends object>(fields: { [Key in keyof T]: Check<T[Key]> }): Check<T> {
  const keys = Object.keys(fields) as (keyof T & string)[];
  return (value): value is T =>
    isObject(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key) && fields[key](value[key]));
}

function arrayOf<T>(check: Check<T>): Check<T[]> {
  return (value): value is T[] => Array.isArray(value) && value.every(check);
}

function nullable<T>(check: Check<T>): Check<T | null> {
  return (value): value is T | null => value === null || check(value);
}

function oneOf<T extends string | number | boolean | null>(...options: T[]): Check<T> {
  return (value): value is T => options.some((option) => value === option);
}

const isString: Check<string> = (value): value is string => typeof value === "string";
const isNonBlank: Check<string> = (value): value is string =>
  isString(value) && value.trim().length > 0;
const isPositive: Check<number> = (value): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > 0;
const isInteger: Check<number> = (value): value is number => Number.isSafeInteger(value);
const isDate: Check<Date> = (value): value is Date => value instanceof Date;

const isVehicle = recordOf<Vehicle>({
  id: isNonBlank,
  name: isNonBlank,
  make: nullable(isString),
  model: nullable(isString),
  year: nullable(isInteger),
  plate: nullable(isString),
  archived: oneOf(true, false),
  createdAt: isDate,
});

const entryFields = {
  id: isNonBlank,
  vehicleId: isNonBlank,
  recordedAt: isDate,
  createdAt: isDate,
  updatedAt: isDate,
};

const isDrive = recordOf<Drive>({
  ...entryFields,
  distanceKm: isPositive,
  durationMinutes: isPositive,
  speedKmh: isPositive,
  consumptionLitresPer100Km: isPositive,
  acOn: oneOf(true, false),
  calculatedField: nullable(oneOf("distance", "duration", "speed")),
});

const isRefuel = recordOf<Refuel>({
  ...entryFields,
  volumeLitres: isPositive,
  totalPrice: isPositive,
  pricePerGallon: isPositive,
  calculatedField: nullable(oneOf("volume", "totalPrice", "pricePerGallon")),
});

const isUnits = recordOf<Units>({
  distance: oneOf("km", "mi"),
  volume: oneOf("L", "gal"),
  consumption: oneOf(...consumptionUnits),
  speed: oneOf("km/h", "mph"),
});

const isBackup = recordOf<Backup>({
  version: oneOf(VERSION),
  exportedAt: isDate,
  vehicles: arrayOf(isVehicle),
  drives: arrayOf(isDrive),
  refuels: arrayOf(isRefuel),
  settings: recordOf<Settings>({
    displayUnits: isUnits,
    inputUnits: isUnits,
    currency: oneOf("PEN", "USD"),
    activeVehicleId: nullable(isNonBlank),
  }),
});

export function serializeBackup(data: BackupData, exportedAt: Date): string {
  const { vehicles, drives, refuels, settings } = data;
  return JSON.stringify({ version: VERSION, exportedAt, vehicles, drives, refuels, settings }, null, 2);
}

export function parseBackup(contents: string): Backup {
  const invalidMessage = "The file is not a valid Fuelytics Backup.";
  let backup: unknown;
  try {
    backup = JSON.parse(contents, reviveTimestamp);
  } catch {
    throw new Error(invalidMessage);
  }
  if (isObject(backup) && Number.isInteger(backup.version) && backup.version !== VERSION) {
    throw new Error(`Backup format version ${backup.version} is unsupported.`);
  }
  if (!isBackup(backup) || !hasConsistentRecords(backup)) throw new Error(invalidMessage);
  return backup;
}

function hasConsistentRecords({ vehicles, drives, refuels, settings }: BackupData): boolean {
  const vehiclesById = new Map(vehicles.map((vehicle) => [vehicle.id, vehicle]));
  const { activeVehicleId } = settings;
  return (
    vehiclesById.size === vehicles.length &&
    new Set(drives.map(({ id }) => id)).size === drives.length &&
    new Set(refuels.map(({ id }) => id)).size === refuels.length &&
    drives.every(({ vehicleId }) => vehiclesById.has(vehicleId)) &&
    refuels.every(({ vehicleId }) => vehiclesById.has(vehicleId)) &&
    (activeVehicleId === null || vehiclesById.get(activeVehicleId)?.archived === false)
  );
}

function reviveTimestamp(key: string, value: unknown) {
  if (!timestampKeys.has(key) || typeof value !== "string") return value;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString() === value ? date : value;
}
