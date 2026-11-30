import { Text, View } from "react-native";
import type { Settings } from "../db/app-repository";
import type { Refuel } from "../db/refuel-repository";
import { volumeFromLitres, volumeToLitres, type VolumeUnit } from "../domain";
import { useAppTheme } from "../theme";
import { LineIcon } from "./flow-controls";
import { formatRefuelPrice } from "./refuel-price";

const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const volumeFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function RefuelHistoryRow({
  refuel,
  volumeUnit,
  currency,
}: {
  refuel: Refuel;
  volumeUnit: VolumeUnit;
  currency: Settings["currency"];
}) {
  const { colors } = useAppTheme();
  const volume = volumeFromLitres(refuel.volumeLitres, volumeUnit);
  const unitPrice = refuel.pricePerGallon / volumeFromLitres(volumeToLitres(1, "gal"), volumeUnit);

  return (
    <View className="min-h-[72px] flex-row items-center gap-[14px] border-b border-track px-[4px] py-[8px] dark:border-track-dark">
      <View className="h-[44px] w-[44px] items-center justify-center rounded-full bg-surface dark:bg-surface-dark">
        <LineIcon
          path="M4 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h12M4 10h10M14 8h2a2 2 0 0 1 2 2v6a1.5 1.5 0 0 0 3 0V8l-3-3"
          color={colors["strong-muted"]}
          size={22}
        />
      </View>
      <View className="flex-1">
        <Text className="font-app-semibold text-base tabular-nums text-primary dark:text-primary-dark">
          Refuel, {volumeFormat.format(volume)} {volumeUnit}
        </Text>
        <Text className="font-app-body text-sm tabular-nums text-secondary dark:text-secondary-dark">
          {timeFormat.format(refuel.recordedAt)}, {formatRefuelPrice(unitPrice, currency)} per {volumeUnit}
        </Text>
      </View>
      <Text className="max-w-[38%] text-right font-app-readout-semibold text-[22px] tabular-nums text-primary dark:text-primary-dark">
        {formatRefuelPrice(refuel.totalPrice, currency)}
      </Text>
    </View>
  );
}
