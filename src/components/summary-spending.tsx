import type { Settings, SpendingSummary, Units } from "../domain";
import { formatRefuelPrice } from "./refuel-price";
import { ListRow, Panel, Section } from "./ui";

const volumeFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

export function SummarySpending({
  spending,
  currency,
  units,
}: {
  spending: SpendingSummary;
  currency: Settings["currency"];
  units: Pick<Units, "volume" | "distance">;
}) {
  const { refuelCount, totalSpent, fuelBought, averagePricePerGallon, fuelCost, costPerDistanceUnit } = spending;
  const spentLabel = refuelCount === null
    ? "Spent"
    : `Spent on ${refuelCount.toLocaleString()} ${refuelCount === 1 ? "refuel" : "refuels"}`;
  const price = (value: number | null) => value === null ? "—" : formatRefuelPrice(value, currency);

  return (
    <Section heading="Spending">
      <Panel padding="list">
        <ListRow label={spentLabel} value={price(totalSpent)} divider />
        <ListRow label="Fuel bought" value={fuelBought === null ? "—" : `${volumeFormat.format(fuelBought)} ${units.volume}`} divider />
        <ListRow label="Average price" value={averagePricePerGallon === null ? "—" : `${price(averagePricePerGallon)} per gal`} divider />
        <ListRow label="Cost of fuel used" value={price(fuelCost)} divider />
        <ListRow label={units.distance === "mi" ? "Cost per mile" : "Cost per km"} value={price(costPerDistanceUnit)} />
      </Panel>
    </Section>
  );
}
