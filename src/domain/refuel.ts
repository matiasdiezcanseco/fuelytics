import type { RecordedEntry } from "./recorded-entry";
import { volumeFromLitres, volumeToLitres, type Units } from "./units";

export type RefuelPurchaseField = "volume" | "totalPrice" | "pricePerGallon";
export type RefuelInput = Partial<Record<RefuelPurchaseField, number>>;

export type CompletedRefuel = {
  volumeLitres: number;
  totalPrice: number;
  pricePerGallon: number;
  calculatedField: RefuelPurchaseField | null;
};

export type Refuel = CompletedRefuel & RecordedEntry;

export function refuelInputForEdit(refuel: CompletedRefuel, units: Pick<Units, "volume">): RefuelInput {
  return {
    volume: refuel.calculatedField === "volume" ? undefined : volumeFromLitres(refuel.volumeLitres, units.volume),
    totalPrice: refuel.calculatedField === "totalPrice" ? undefined : refuel.totalPrice,
    pricePerGallon: refuel.calculatedField === "pricePerGallon" ? undefined : refuel.pricePerGallon,
  };
}

function isPositive(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0;
}

export function completeRefuel(
  input: RefuelInput,
  inputUnits: Pick<Units, "volume">,
  recentPricePerGallon?: number,
) {
  let volumeLitres = input.volume === undefined ? undefined : volumeToLitres(input.volume, inputUnits.volume);
  let { totalPrice, pricePerGallon } = input;
  let calculatedField: RefuelPurchaseField | null = null;

  if (volumeLitres === undefined && isPositive(totalPrice) && isPositive(pricePerGallon)) {
    volumeLitres = volumeToLitres(totalPrice / pricePerGallon, "gal");
    calculatedField = "volume";
  } else if (totalPrice === undefined && isPositive(volumeLitres) && isPositive(pricePerGallon)) {
    totalPrice = volumeFromLitres(volumeLitres, "gal") * pricePerGallon;
    calculatedField = "totalPrice";
  } else if (pricePerGallon === undefined && isPositive(volumeLitres) && isPositive(totalPrice)) {
    pricePerGallon = totalPrice / volumeFromLitres(volumeLitres, "gal");
    calculatedField = "pricePerGallon";
  }

  const errors: Partial<Record<RefuelPurchaseField | "purchase", string>> = {};
  if (volumeLitres !== undefined && !isPositive(volumeLitres)) errors.volume = "Enter a fuel volume greater than zero.";
  if (totalPrice !== undefined && !isPositive(totalPrice)) errors.totalPrice = "Enter a total price greater than zero.";
  if (pricePerGallon !== undefined && !isPositive(pricePerGallon)) {
    errors.pricePerGallon = "Enter a price per Gallon greater than zero.";
  }
  if ([volumeLitres, totalPrice, pricePerGallon].filter(isPositive).length < 2) {
    errors.purchase = "Enter at least two valid purchase amounts.";
  }

  const refuel: CompletedRefuel | null =
    isPositive(volumeLitres) && isPositive(totalPrice) && isPositive(pricePerGallon)
      ? { volumeLitres, totalPrice, pricePerGallon, calculatedField }
      : null;
  let warning: "above" | "below" | null = null;
  if (refuel && isPositive(recentPricePerGallon)) {
    const ratio = refuel.pricePerGallon / recentPricePerGallon;
    if (ratio > 1.2) warning = "above";
    else if (ratio < 0.8) warning = "below";
  }

  return { refuel, errors, warning };
}
