import { summarize, unitsForPreset } from "./index";

const { displayUnits } = unitsForPreset("metric");
const anchorDate = new Date(2026, 10, 18, 12);
const trip = {
  recordedAt: anchorDate,
  distanceKm: 20,
  durationMinutes: 35,
  consumptionLitresPer100Km: 5,
  speedKmh: 50,
  acOn: true,
};

test("compares AC on and off with distance-weighted consumption and Drive counts", () => {
  const stats = summarize(
    [
      trip,
      { ...trip, distanceKm: 80, consumptionLitresPer100Km: 10 },
      { ...trip, acOn: false },
      { ...trip, acOn: false, recordedAt: new Date(2026, 11, 1) },
    ],
    [],
    { periodType: "month", anchorDate, displayUnits },
  );

  expect(stats).toHaveProperty("acComparison", {
    on: { averageConsumption: 9, driveCount: 2 },
    off: { averageConsumption: 5, driveCount: 1 },
    relativeFuelUseChange: 0.8,
  });
});

test.each(["L/100 km", "km/L", "km/gal", "mpg"] as const)(
  "reports the change in fuel used per distance with AC on when displaying %s",
  (consumption) => {
    const options = { periodType: "month", anchorDate, displayUnits: { ...displayUnits, consumption } } as const;
    const acOff = { ...trip, acOn: false, consumptionLitresPer100Km: 10 };
    const moreFuel = summarize([{ ...trip, consumptionLitresPer100Km: 12 }, acOff], [], options);
    const lessFuel = summarize([{ ...trip, consumptionLitresPer100Km: 8 }, acOff], [], options);

    expect(moreFuel.acComparison).toHaveProperty("relativeFuelUseChange", 0.2);
    expect(lessFuel.acComparison).toHaveProperty("relativeFuelUseChange", -0.2);
  },
);

test("assigns Drives to round speed bands in km/h and mph", () => {
  const drives = [
    { ...trip, speedKmh: 14, consumptionLitresPer100Km: 8 },
    { ...trip, speedKmh: 15, consumptionLitresPer100Km: 5 },
    { ...trip, speedKmh: 29, distanceKm: 80, consumptionLitresPer100Km: 10 },
    { ...trip, speedKmh: 30, consumptionLitresPer100Km: 7 },
    { ...trip, speedKmh: 45, consumptionLitresPer100Km: 6 },
    { ...trip, speedKmh: 60, consumptionLitresPer100Km: 9 },
    { ...trip, speedKmh: 95, consumptionLitresPer100Km: 12 },
    { ...trip, speedKmh: 100, recordedAt: new Date(2026, 11, 1) },
  ];
  const options = { periodType: "month", anchorDate, displayUnits } as const;

  expect(summarize(drives, [], options)).toHaveProperty("speedBands", [
    { min: null, max: 15, averageConsumption: 8 },
    { min: 15, max: 30, averageConsumption: 9 },
    { min: 30, max: 45, averageConsumption: 7 },
    { min: 45, max: 60, averageConsumption: 6 },
    { min: 60, max: null, averageConsumption: 10.5 },
  ]);
  expect(summarize(drives, [], { ...options, displayUnits: { ...displayUnits, speed: "mph" } }))
    .toHaveProperty("speedBands", [
      { min: null, max: 10, averageConsumption: 6.5 },
      { min: 10, max: 20, averageConsumption: 9.4 },
      { min: 20, max: 30, averageConsumption: 6 },
      { min: 30, max: 40, averageConsumption: 9 },
      { min: 40, max: null, averageConsumption: 12 },
    ]);
});

test("plots weighted daily consumption from local Monday with gaps for days without Drives", () => {
  const monday = new Date(2026, 10, 30);
  const sunday = new Date(2026, 11, 6);
  const stats = summarize(
    [
      { ...trip, recordedAt: new Date(2026, 11, 6, 23, 59), consumptionLitresPer100Km: 4 },
      { ...trip, recordedAt: monday },
      { ...trip, recordedAt: new Date(2026, 10, 30, 23, 59), distanceKm: 80, consumptionLitresPer100Km: 10 },
      { ...trip, recordedAt: new Date(2026, 10, 29, 23, 59) },
      { ...trip, recordedAt: new Date(2026, 11, 7) },
    ],
    [],
    { periodType: "week", anchorDate: sunday, displayUnits },
  );

  expect(stats).toHaveProperty("trend", [
    { start: monday, averageConsumption: 9 },
    { start: new Date(2026, 11, 1), averageConsumption: null },
    { start: new Date(2026, 11, 2), averageConsumption: null },
    { start: new Date(2026, 11, 3), averageConsumption: null },
    { start: new Date(2026, 11, 4), averageConsumption: null },
    { start: new Date(2026, 11, 5), averageConsumption: null },
    { start: sunday, averageConsumption: 4 },
  ]);
});

test("plots a year in monthly buckets and converts the weighted results to Display units", () => {
  const stats = summarize(
    [
      { ...trip, recordedAt: new Date(2026, 0, 1), distanceKm: 25, consumptionLitresPer100Km: 10 },
      { ...trip, recordedAt: new Date(2026, 0, 31, 23, 59), distanceKm: 75, consumptionLitresPer100Km: 2 },
      { ...trip, recordedAt: new Date(2026, 11, 31, 23, 59), consumptionLitresPer100Km: 8 },
    ],
    [],
    { periodType: "year", anchorDate, displayUnits: { ...displayUnits, consumption: "km/L" } },
  );

  expect(stats.trend).toHaveLength(12);
  expect(stats.trend[0]).toEqual({ start: new Date(2026, 0, 1), averageConsumption: 25 });
  expect(stats.trend[1]).toEqual({ start: new Date(2026, 1, 1), averageConsumption: null });
  expect(stats.trend[11]).toEqual({ start: new Date(2026, 11, 1), averageConsumption: 12.5 });
});

test("leaves consumption breakdowns empty when the Period contains only Refuels", () => {
  const stats = summarize([], [{ recordedAt: anchorDate, totalPrice: 10, volumeLitres: 5 }], { periodType: "month", anchorDate, displayUnits });

  expect(stats.acComparison).toEqual({
    on: { averageConsumption: null, driveCount: null },
    off: { averageConsumption: null, driveCount: null },
    relativeFuelUseChange: null,
  });
  expect(stats.speedBands.map((band) => band.averageConsumption)).toEqual([null, null, null, null, null]);
  expect(stats.trend).toHaveLength(30);
  expect(stats.trend.every((point) => point.averageConsumption === null)).toBe(true);
});
