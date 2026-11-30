import type { CompletedRefuel } from "./refuel";
import { volumeFromLitres, type VolumeUnit } from "./units";

export type SummaryRefuel = Pick<CompletedRefuel, "volumeLitres" | "totalPrice"> & {
  recordedAt: Date;
};

export type SpendingSummary = {
  refuelCount: number | null;
  totalSpent: number | null;
  fuelBought: number | null;
  averagePricePerGallon: number | null;
  costPerDistanceUnit: number | null;
};

export function summarizeSpending(
  refuels: readonly SummaryRefuel[],
  distance: number,
  unit: VolumeUnit,
): SpendingSummary {
  if (refuels.length === 0) {
    return {
      refuelCount: null,
      totalSpent: null,
      fuelBought: null,
      averagePricePerGallon: null,
      costPerDistanceUnit: null,
    };
  }

  let totalSpent = 0;
  let volumeLitres = 0;
  for (const refuel of refuels) {
    totalSpent += refuel.totalPrice;
    volumeLitres += refuel.volumeLitres;
  }

  return {
    refuelCount: refuels.length,
    totalSpent,
    fuelBought: volumeFromLitres(volumeLitres, unit),
    averagePricePerGallon: volumeLitres > 0 ? totalSpent / volumeFromLitres(volumeLitres, "gal") : null,
    costPerDistanceUnit: distance > 0 ? totalSpent / distance : null,
  };
}
