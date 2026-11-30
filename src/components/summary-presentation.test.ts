import { formatLastDrive, getConsumptionRangeReadings } from "./summary-presentation";

describe("Summary consumption range", () => {
  it("puts the best and worst drives on the existing fuel-use scale", () => {
    const { best, worst, band, marker } = getConsumptionRangeReadings(8.1, { min: 5.9, max: 11.2 }, "L/100 km");

    expect(best).toBe(5.9);
    expect(worst).toBe(11.2);
    expect(band?.start).toBeCloseTo(0.295);
    expect(band?.end).toBeCloseTo(0.56);
    expect(marker).toBeCloseTo(0.405);
  });

  it("labels the higher km/L reading as best while the range still runs from lower to higher fuel use", () => {
    expect(getConsumptionRangeReadings(10, { min: 6.25, max: 12.5 }, "km/L")).toEqual({
      best: 12.5,
      worst: 6.25,
      band: { start: 0.4, end: 0.8 },
      marker: 0.5,
    });
  });

  it("leaves the range track empty for a Period without consumption data", () => {
    expect(getConsumptionRangeReadings(null, null, "mpg")).toEqual({
      best: undefined,
      worst: undefined,
      band: undefined,
      marker: undefined,
    });
  });
});

describe("Summary vehicle detail", () => {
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
});
