import type { Settings } from "../db/app-repository";

const priceFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function currencySymbol(currency: Settings["currency"]) {
  return currency === "PEN" ? "S/" : "$";
}

export function formatRefuelPrice(price: number, currency: Settings["currency"]) {
  return `${currencySymbol(currency)} ${priceFormat.format(price)}`;
}
