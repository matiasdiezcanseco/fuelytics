import { Text, View } from "react-native";
import type { Settings } from "../db/app-repository";
import type { SpendingSummary, VolumeUnit } from "../domain";
import { formatRefuelPrice } from "./refuel-price";
import { SummaryReadout } from "./summary-readout";

const volumeFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });

export function SummarySpending({
  spending,
  currency,
  volumeUnit,
}: {
  spending: SpendingSummary;
  currency: Settings["currency"];
  volumeUnit: VolumeUnit;
}) {
  const { refuelCount, totalSpent, fuelBought, averagePricePerGallon, costPerKm } = spending;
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
          <SummaryReadout compact label="Fuel bought" value={fuelBought === null ? "—" : volumeFormat.format(fuelBought)} unit={volumeUnit} />
        </View>
        <View className="flex-row gap-px">
          <SummaryReadout compact label="Average price" value={price(averagePricePerGallon)} unit="/gal" />
          <SummaryReadout compact label="Cost per km" value={price(costPerKm)} unit="/km" />
        </View>
      </View>
    </View>
  );
}
