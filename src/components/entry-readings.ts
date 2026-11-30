import { parseDecimal } from "../domain";

const draftReadingFormat = new Intl.NumberFormat(undefined, {
  useGrouping: false,
  numberingSystem: "latn",
  maximumSignificantDigits: 8,
});

export function formatDraftReading(value?: number) {
  return value === undefined ? "" : draftReadingFormat.format(value);
}

export function readDraftReading(value: string, original?: number, formatOriginal = formatDraftReading) {
  if (value.trim() === "") return undefined;
  // Keep the stored precision when the user leaves a prefilled reading alone.
  if (original !== undefined && value === formatOriginal(original)) return original;
  return parseDecimal(value) ?? NaN;
}
