import type { ComponentProps } from "react";
import {
  consumptionFromLitresPer100Km, distanceFromKm, volumeFromLitres,
  type Drive, type Refuel, type Settings, type Units,
} from "../domain";
import { formatRefuelPrice } from "./refuel-price";
import { ListRow } from "./ui";

export type HistoryEntry =
  | { kind: "drive"; record: Drive }
  | { kind: "refuel"; record: Refuel };

type RowActions = Pick<ComponentProps<typeof ListRow>,
  "divider" | "disabled" | "onPress" | "onLongPress" |
  "accessibilityHint" | "accessibilityActions" | "onAccessibilityAction"
>;

const readingFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const volumeFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const minutesFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const paddedMinutesFormat = new Intl.NumberFormat(undefined, { minimumIntegerDigits: 2 });
const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

function formatDuration(minutes: number) {
  const rounded = Math.round(minutes);
  if (rounded === 0) return `${minutesFormat.format(minutes)} min`;
  const hours = Math.floor(rounded / 60);
  if (hours === 0) return `${rounded.toLocaleString()} min`;
  return `${hours.toLocaleString()} h ${paddedMinutesFormat.format(rounded % 60)} min`;
}

export function HistoryRow({ entry, units, currency, ...actions }: RowActions & {
  entry: HistoryEntry;
  units: Units;
  currency: Settings["currency"];
}) {
  const time = timeFormat.format(entry.record.recordedAt);

  if (entry.kind === "drive") {
    const drive = entry.record;
    const distance = distanceFromKm(drive.distanceKm, units.distance);
    const consumption = consumptionFromLitresPer100Km(drive.consumptionLitresPer100Km, units.consumption);
    return (
      <ListRow
        {...actions}
        variant="record"
        icon="drive"
        label={`${readingFormat.format(distance)} ${units.distance} in ${formatDuration(drive.durationMinutes)}`}
        detail={`Drive at ${time}, ${drive.acOn ? "AC on" : "AC off"}`}
        detailIcon={drive.acOn ? "acOn" : undefined}
        value={consumption === null ? "—" : readingFormat.format(consumption)}
        valueDetail={units.consumption}
      />
    );
  }

  const refuel = entry.record;
  const volume = volumeFromLitres(refuel.volumeLitres, "gal");
  return (
    <ListRow
      {...actions}
      variant="record"
      icon="refuel"
      label={`${volumeFormat.format(volume)} gal`}
      detail={`Refuel at ${time}, ${formatRefuelPrice(refuel.pricePerGallon, currency)} per gal`}
      value={formatRefuelPrice(refuel.totalPrice, currency)}
    />
  );
}
