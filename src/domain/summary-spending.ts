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
  driven: { distance: number; fuelUsedLitres: number },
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

  const pricePerLitre = volumeLitres > 0 ? totalSpent / volumeLitres : null;
  return {
    refuelCount: refuels.length,
    totalSpent,
    fuelBought: volumeFromLitres(volumeLitres, unit),
    averagePricePerGallon: pricePerLitre === null ? null : totalSpent / volumeFromLitres(volumeLitres, "gal"),
    // Price the fuel the Drives burned, not the fuel bought: a full tank bought
    // in a Period is mostly driven in later Periods.
    costPerDistanceUnit: pricePerLitre !== null && driven.distance > 0
      ? (pricePerLitre * driven.fuelUsedLitres) / driven.distance
      : null,
  };
}
