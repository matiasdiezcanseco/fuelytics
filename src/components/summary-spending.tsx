import { Text, View } from "react-native";
import type { Settings } from "../db/app-repository";
import type { SpendingSummary, Units } from "../domain";
import { formatRefuelPrice } from "./refuel-price";
import { SummaryReadout } from "./summary-readout";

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
  const { refuelCount, totalSpent, fuelBought, averagePricePerGallon, costPerDistanceUnit } = spending;
  const spentLabel = refuelCount === null
    ? "Spent"
    : `Spent on ${refuelCount.toLocaleString()} ${refuelCount === 1 ? "refuel" : "refuels"}`;
  const price = (value: number | null) => value === null ? "—" : formatRefuelPrice(value, currency);

  return (
    <View className="gap-[12px]">
      <Text accessibilityRole="header" className="font-app-semibold text-[18px] text-primary dark:text-primary-dark">
        Spending
      </Text>
      <View className="gap-px overflow-hidden rounded-[16px] border border-border bg-border dark:border-border-dark dark:bg-border-dark">
        <View className="flex-row gap-px">
          <SummaryReadout compact label={spentLabel} value={price(totalSpent)} />
          <SummaryReadout compact label="Fuel bought" value={fuelBought === null ? "—" : volumeFormat.format(fuelBought)} unit={units.volume} />
        </View>
        <View className="flex-row gap-px">
          <SummaryReadout compact label="Average price" value={price(averagePricePerGallon)} unit="/gal" />
          <SummaryReadout compact label={units.distance === "mi" ? "Cost per mile" : "Cost per km"} value={price(costPerDistanceUnit)} unit={`/${units.distance}`} />
        </View>
      </View>
    </View>
  );
}
