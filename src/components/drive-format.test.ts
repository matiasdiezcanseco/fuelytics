import { durationClock, durationLong, formatConsumption, formatConsumptionInput, formatLastDrive } from "./drive-format";
import { readDraftReading } from "./entry-readings";

it("formats driving time as hours and minutes in Summary and as a phrase in History", () => {
  const minutes = 65.2;
  const expected = {
    clock: "1:05",
    long: "1 h 05 min",
  };
  expect({ clock: durationClock(minutes), long: durationLong(minutes) }).toEqual(expected);
});

it("keeps fractional minutes in History when a Drive rounds to zero minutes", () => {
  const value = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 }).format(0.3);
  expect(durationLong(0.3)).toBe(`${value} min`);
});

it("shows one decimal for whole and fractional consumption readings", () => {
  expect([formatConsumption(8), formatConsumption(8.16)]).toEqual(["8.0", "8.2"]);
});

it("prefills consumption with one decimal and keeps the stored precision when left alone", () => {
  const original = 8.137;
  const input = formatConsumptionInput(original);

  expect(input).toBe("8.1");
  expect(readDraftReading(input, original, formatConsumptionInput)).toBe(original);
  expect(readDraftReading("8.2", original, formatConsumptionInput)).toBe(8.2);
});

describe("Last drive labels", () => {
  const today = new Date(2026, 10, 2, 16);

  it("calls a drive earlier on the current local date today", () => {
    const drive = new Date(2026, 10, 2, 8, 15);

    expect(formatLastDrive(drive, today)).toMatch(/^Last drive today at .+$/);
  });

  it("shows the date of an earlier drive and omits the detail for a vehicle without drives", () => {
    const drive = new Date(2026, 10, 1, 8, 15);
    const date = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(drive);

    expect(formatLastDrive(drive, today)).toContain(date);
    expect(formatLastDrive(undefined, today)).toBeUndefined();
  });

  it("uses the same calendar date in the switcher and leaves out the time", () => {
    const drive = new Date(2026, 10, 1, 8, 15);
    const date = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", year: "numeric" }).format(drive);

    expect(formatLastDrive(drive, today, { includeTime: false })).toBe(`Last drive ${date}`);
  });
});
