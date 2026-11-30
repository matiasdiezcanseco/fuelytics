import { consumptionToLitresPer100Km, type ConsumptionUnit, type DrivingSummary } from "../domain";

const scaleMax = 20;

export function getConsumptionRangeReadings(
  average: DrivingSummary["averageConsumption"],
  range: DrivingSummary["consumptionRange"],
  unit: ConsumptionUnit,
) {
  function position(value: number) {
    const metric = consumptionToLitresPer100Km(value, unit) ?? scaleMax;
    return Math.max(0, Math.min(scaleMax, metric)) / scaleMax;
  }

  // The range runs from lower to higher fuel use, including with inverse units.
  const direct = unit === "L/100 km";
  const best = direct ? range?.min : range?.max;
  const worst = direct ? range?.max : range?.min;
  return {
    best,
    worst,
    band: best === undefined || worst === undefined
      ? undefined
      : { start: position(best), end: position(worst) },
    marker: average === null ? undefined : position(average),
  };
}
