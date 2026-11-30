const shortDate = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" });
const shortTime = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const minutesFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const paddedMinutesFormat = new Intl.NumberFormat(undefined, { minimumIntegerDigits: 2, useGrouping: false });
const consumptionDigits = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
const consumptionFormat = new Intl.NumberFormat(undefined, consumptionDigits);
const consumptionInputFormat = new Intl.NumberFormat(undefined, {
  ...consumptionDigits,
  useGrouping: false,
  numberingSystem: "latn",
});

export function formatConsumption(value: number) {
  return consumptionFormat.format(value);
}

export function formatConsumptionInput(value?: number) {
  return value === undefined ? "" : consumptionInputFormat.format(value);
}

function roundedDuration(durationMinutes: number) {
  const minutes = Math.round(durationMinutes);
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}

export function durationClock(durationMinutes: number) {
  const { hours, minutes } = roundedDuration(durationMinutes);
  return `${hours.toLocaleString()}:${paddedMinutesFormat.format(minutes)}`;
}

export function durationLong(durationMinutes: number) {
  const { hours, minutes } = roundedDuration(durationMinutes);
  if (hours === 0) {
    return `${minutes ? minutes.toLocaleString() : minutesFormat.format(durationMinutes)} min`;
  }
  return `${hours.toLocaleString()} h ${paddedMinutesFormat.format(minutes)} min`;
}

export function formatLastDrive(
  recordedAt: Date | undefined,
  now: Date,
  { includeTime = true }: { includeTime?: boolean } = {},
) {
  if (!recordedAt) return undefined;
  const day = recordedAt.toDateString() === now.toDateString() ? "today" : shortDate.format(recordedAt);
  const time = includeTime ? ` at ${shortTime.format(recordedAt)}` : "";
  return `Last drive ${day}${time}`;
}
