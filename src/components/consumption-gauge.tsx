import type { ConsumptionUnit, DrivingSummary } from "../domain";
import { getConsumptionRangeReadings } from "./summary-presentation";
import { Fill, Inline, RangeBar, Stack, Text, ValueWithUnit } from "./ui";

const readingFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

type ConsumptionGaugeProps = Pick<DrivingSummary, "averageConsumption" | "consumptionRange"> & {
  unit: ConsumptionUnit;
};

export function ConsumptionGauge({ averageConsumption, consumptionRange, unit }: ConsumptionGaugeProps) {
  const average = averageConsumption === null ? "—" : readingFormat.format(averageConsumption);
  const { best, worst, band, marker } = getConsumptionRangeReadings(averageConsumption, consumptionRange, unit);
  const bestLabel = best === undefined ? undefined : `Best drive ${readingFormat.format(best)}`;
  const worstLabel = worst === undefined ? undefined : `Worst drive ${readingFormat.format(worst)}`;
  const rangeLabel = averageConsumption === null
    ? "No average consumption for this Period"
    : `Average consumption ${average} ${unit}, weighted by distance.`;
  const accessibilityLabel = bestLabel && worstLabel
    ? `${rangeLabel} ${bestLabel}. ${worstLabel}.`
    : rangeLabel;

  return (
    <Stack gap="panel">
      <Stack gap="tight">
        <Text variant="secondary">Average consumption</Text>
        <ValueWithUnit value={average} unit={unit} variant="hero" />
      </Stack>
      <Stack gap="medium">
        <RangeBar band={band} marker={marker} accessibilityLabel={accessibilityLabel} />
        {bestLabel && worstLabel && (
          <Inline>
            <Fill><Text variant="caption">{bestLabel}</Text></Fill>
            <Fill><Text variant="caption" align="right">{worstLabel}</Text></Fill>
          </Inline>
        )}
      </Stack>
    </Stack>
  );
}
