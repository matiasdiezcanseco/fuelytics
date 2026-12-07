import type { CompletedRefuel } from "./refuel";
import { volumeFromLitres, type VolumeUnit } from "./units";

export type SummaryRefuel = Pick<CompletedRefuel, "volumeLitres" | "totalPrice"> & {
  recordedAt: Date;
};

export type PricedDrive = {
  recordedAt: Date;
  fuelUsedLitres: number;
};

export type SpendingSummary = {
  refuelCount: number | null;
  totalSpent: number | null;
  fuelBought: number | null;
  averagePricePerGallon: number | null;
  fuelCost: number | null;
  costPerDistanceUnit: number | null;
};

/**
 * Prices the fuel a Drive burned at the price of the tank it came from: the
 * latest Refuel recorded at or before the Drive. A Drive recorded before the
 * first Refuel uses the first Refuel's price.
 */
export function priceFuelUsed(drives: readonly PricedDrive[], refuels: readonly SummaryRefuel[]): number | null {
  const priced = refuels
    .filter(({ volumeLitres }) => volumeLitres > 0)
    .map(({ recordedAt, volumeLitres, totalPrice }) => ({ at: recordedAt.getTime(), perLitre: totalPrice / volumeLitres }))
    .sort((a, b) => a.at - b.at);
  if (priced.length === 0) return null;

  let cost = 0;
  for (const drive of drives) {
    const at = drive.recordedAt.getTime();
    let perLitre = priced[0].perLitre;
    for (const refuel of priced) {
      if (refuel.at > at) break;
      perLitre = refuel.perLitre;
    }
    cost += drive.fuelUsedLitres * perLitre;
  }
  return cost;
}

export function summarizeSpending(
  periodRefuels: readonly SummaryRefuel[],
  driven: { distance: number; drives: readonly PricedDrive[]; allRefuels: readonly SummaryRefuel[] },
  unit: VolumeUnit,
): SpendingSummary {
  // Driving cost does not depend on buying fuel in the Period: a tank bought
  // in one Period is mostly driven in later ones.
  const fuelCost = driven.drives.length > 0 ? priceFuelUsed(driven.drives, driven.allRefuels) : null;
  const costPerDistanceUnit = fuelCost !== null && driven.distance > 0 ? fuelCost / driven.distance : null;

  if (periodRefuels.length === 0) {
    return {
      refuelCount: null,
      totalSpent: null,
      fuelBought: null,
      averagePricePerGallon: null,
      fuelCost,
      costPerDistanceUnit,
    };
  }

  let totalSpent = 0;
  let volumeLitres = 0;
  for (const refuel of periodRefuels) {
    totalSpent += refuel.totalPrice;
    volumeLitres += refuel.volumeLitres;
  }

  return {
    refuelCount: periodRefuels.length,
    totalSpent,
    fuelBought: volumeFromLitres(volumeLitres, unit),
    averagePricePerGallon: volumeLitres > 0 ? totalSpent / volumeFromLitres(volumeLitres, "gal") : null,
    fuelCost,
    costPerDistanceUnit,
  };
}
