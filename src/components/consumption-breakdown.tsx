import type { DrivingSummary, PeriodType, Units } from "../domain";
import { Divider, Fill, Icon, Inline, ListRow, Panel, ProgressBar, Section, Stack, StatusDot, Text, ValueWithUnit } from "./ui";

const readingFormat = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const percentFormat = new Intl.NumberFormat(undefined, { style: "percent", maximumFractionDigits: 1 });

export function AcComparison({
  comparison,
  unit,
  periodType,
}: {
  comparison: DrivingSummary["acComparison"];
  unit: Units["consumption"];
  periodType: PeriodType;
}) {
  const { on, off, relativeFuelUseChange } = comparison;
  const scale = Math.max(1, on.averageConsumption ?? 0, off.averageConsumption ?? 0) / 0.9;
  const rows = [
    { label: "AC on", icon: "acOn", iconTone: "ac", barTone: "ac", ...on },
    { label: "AC off", icon: "acOff", iconTone: "secondary", barTone: "muted", ...off },
  ] as const;
  let comparisonText: string | null = null;
  if (relativeFuelUseChange !== null && on.averageConsumption !== null && off.averageConsumption !== null) {
    const metric = unit === "L/100 km";
    const difference = Math.abs(on.averageConsumption - off.averageConsumption);
    if (metric ? difference < 0.05 : Math.abs(relativeFuelUseChange) < 0.0005) {
      comparisonText = `Driving used about the same fuel per distance with AC on and off this ${periodType}.`;
    } else {
      const amount = metric
        ? `${readingFormat.format(difference)} ${unit}`
        : percentFormat.format(Math.abs(relativeFuelUseChange));
      const direction = relativeFuelUseChange > 0 ? "more" : "less";
      const perDistance = metric ? "" : " per distance";
      comparisonText = `Driving with the AC on used ${amount} ${direction} fuel${perDistance} this ${periodType}.`;
    }
  }

  return (
    <Section heading="AC on vs off">
      <Panel>
        <Stack gap="panel">
          {rows.map(({ label, icon, iconTone, barTone, averageConsumption, driveCount }) => (
            <Stack key={label} gap="medium">
              <Inline align="baseline" justify="between" wrap gap="small">
                <Inline gap="small">
                  <Icon name={icon} tone={iconTone} size={16} />
                  <Text>{label}</Text>
                  <Text variant="caption">
                    {driveCount === null ? "—" : `${driveCount.toLocaleString()} ${driveCount === 1 ? "drive" : "drives"}`}
                  </Text>
                </Inline>
                <ValueWithUnit
                  value={averageConsumption === null ? "—" : readingFormat.format(averageConsumption)}
                  unit={averageConsumption === null ? undefined : unit}
                />
              </Inline>
              <ProgressBar fraction={(averageConsumption ?? 0) / scale} tone={barTone} />
            </Stack>
          ))}
          {comparisonText && (
            <Stack>
              <Divider />
              <Text variant="secondary">{comparisonText}</Text>
            </Stack>
          )}
        </Stack>
      </Panel>
    </Section>
  );
}

function speedBandLabel(min: number | null, max: number | null) {
  if (min === null) return `Under ${max?.toLocaleString()}`;
  if (max === null) return `${min.toLocaleString()}+`;
  return `${min.toLocaleString()} to ${max.toLocaleString()}`;
}

export function SpeedBands({
  bands,
  units,
}: {
  bands: DrivingSummary["speedBands"];
  units: Units;
}) {
  const scale = Math.max(1, ...bands.map((band) => band.averageConsumption ?? 0)) / 0.9;
  const readings = bands.flatMap(({ averageConsumption }) => averageConsumption === null ? [] : [averageConsumption]);
  const bestReading = units.consumption === "L/100 km" ? Math.min(...readings) : Math.max(...readings);
  const bestBands = bands.filter((band) => band.averageConsumption === bestReading);
  const bestLabels = bestBands.map(({ min, max }) => speedBandLabel(min, max).toLowerCase());
  const bestDescription = bestLabels.length > 0
    ? ` You were most efficient in the ${bestLabels.join(" and ")} ${units.speed} ${bestLabels.length === 1 ? "band" : "bands"}.`
    : "";

  return (
    <Section heading="By average speed">
      <Panel padding="list">
        {bands.map(({ min, max, averageConsumption }, index) => {
          const best = averageConsumption === bestReading;
          return (
            <ListRow
              key={min ?? "under"}
              variant="metric"
              label={speedBandLabel(min, max)}
              labelTone={best ? "primary" : "value"}
              labelWeight={best ? "medium" : "regular"}
              middle={<ProgressBar fraction={(averageConsumption ?? 0) / scale} tone={best ? "highlight" : "neutral"} />}
              value={averageConsumption === null ? "—" : readingFormat.format(averageConsumption)}
              status={best ? "good" : undefined}
              divider={index < bands.length - 1}
            />
          );
        })}
      </Panel>
      <Inline gap="small">
        {bestDescription && <StatusDot />}
        <Fill>
          <Text variant="secondary">
            {units.speed}, consumption in {units.consumption}.{bestDescription}
          </Text>
        </Fill>
      </Inline>
    </Section>
  );
}
