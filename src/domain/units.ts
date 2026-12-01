export type DistanceUnit = "km" | "mi";

const KM_PER_MILE = 1.609344;

export function distanceToKm(value: number, unit: DistanceUnit): number {
  return unit === "mi" ? value * KM_PER_MILE : value;
}

export function distanceFromKm(value: number, unit: DistanceUnit): number {
  return unit === "mi" ? value / KM_PER_MILE : value;
}

export type VolumeUnit = "L" | "gal";

const LITRES_PER_GALLON = 3.785411784;

export function volumeToLitres(value: number, unit: VolumeUnit): number {
  return unit === "gal" ? value * LITRES_PER_GALLON : value;
}

export function volumeFromLitres(value: number, unit: VolumeUnit): number {
  return unit === "gal" ? value / LITRES_PER_GALLON : value;
}

export type SpeedUnit = "km/h" | "mph";

export function speedToKmh(value: number, unit: SpeedUnit): number {
  return unit === "mph" ? value * KM_PER_MILE : value;
}

export function speedFromKmh(value: number, unit: SpeedUnit): number {
  return unit === "mph" ? value / KM_PER_MILE : value;
}

export const consumptionUnits = ["L/100 km", "km/L", "km/gal", "mpg"] as const;

export type ConsumptionUnit = (typeof consumptionUnits)[number];

const CONSUMPTION_FACTORS = {
  "km/L": 100,
  "km/gal": 100 * LITRES_PER_GALLON,
  mpg: (100 * LITRES_PER_GALLON) / KM_PER_MILE,
};

// Inverse consumption conversions use the same formula in both directions.
function convertConsumption(
  value: number,
  unit: ConsumptionUnit,
): number | null {
  if (unit === "L/100 km") return value;
  return value === 0 ? null : CONSUMPTION_FACTORS[unit] / value;
}

export const consumptionToLitresPer100Km = convertConsumption;
export const consumptionFromLitresPer100Km = convertConsumption;

export type Units = {
  distance: DistanceUnit;
  volume: VolumeUnit;
  consumption: ConsumptionUnit;
  speed: SpeedUnit;
};

export type UnitPreferences = {
  displayUnits: Units;
  inputUnits: Units;
};

export function updateUnitPreferences(
  preferences: UnitPreferences,
  group: keyof UnitPreferences,
  changes: Partial<Units>,
): UnitPreferences {
  const { displayUnits, inputUnits } = preferences;
  return {
    displayUnits,
    inputUnits,
    [group]: { ...preferences[group], ...changes },
  };
}

export type UnitPreset = "metric" | "us";

const PRESET_UNITS: Record<UnitPreset, Units> = {
  metric: { distance: "km", volume: "L", consumption: "L/100 km", speed: "km/h" },
  us: { distance: "mi", volume: "gal", consumption: "mpg", speed: "mph" },
};

export function unitsForPreset(preset: UnitPreset): UnitPreferences {
  const units = PRESET_UNITS[preset];
  return {
    displayUnits: { ...units },
    inputUnits: { ...units, volume: "gal" },
  };
}
