import { summarize, unitsForPreset } from "./index";

const { displayUnits } = unitsForPreset("metric");
const anchorDate = new Date(2026, 10, 18, 12);

test("summarizes driving totals and weights consumption by distance", () => {
  const stats = summarize(
    [
      { recordedAt: anchorDate, distanceKm: 20, durationMinutes: 35, consumptionLitresPer100Km: 5 },
      { recordedAt: anchorDate, distanceKm: 80, durationMinutes: 75, consumptionLitresPer100Km: 10 },
    ],
    [],
    { periodType: "month", anchorDate, displayUnits },
  );

  expect(stats).toMatchObject({
    distance: 100,
    durationMinutes: 110,
    driveCount: 2,
    fuelUsed: 9,
    averageConsumption: 9,
    consumptionRange: { min: 5, max: 10 },
  });
});

test("a week includes Sunday night and ends at local Monday midnight", () => {
  const sunday = new Date(2026, 10, 29, 23, 59, 59, 999);
  const monday = new Date(2026, 10, 30);
  const trip = { distanceKm: 20, durationMinutes: 35, consumptionLitresPer100Km: 5 };
  const drives = [
    { ...trip, recordedAt: sunday },
    { ...trip, recordedAt: monday, distanceKm: 30 },
  ];

  expect(summarize(drives, [], { periodType: "week", anchorDate: sunday, displayUnits }).distance).toBe(20);
  expect(summarize(drives, [], { periodType: "week", anchorDate: monday, displayUnits }).distance).toBe(30);
});

test("a year includes Drives from January through December of the anchor year", () => {
  const trip = { distanceKm: 20, durationMinutes: 35, consumptionLitresPer100Km: 5 };
  const drives = [
    { ...trip, recordedAt: new Date(2026, 0, 1) },
    { ...trip, recordedAt: new Date(2026, 11, 31, 23, 59) },
    { ...trip, recordedAt: new Date(2027, 0, 1) },
  ];

  expect(summarize(drives, [], { periodType: "year", anchorDate, displayUnits }).driveCount).toBe(2);
});

test("a Period with no Drives returns null driving figures even when there is a Refuel", () => {
  const drive = {
    recordedAt: new Date(2026, 11, 1), distanceKm: 20, durationMinutes: 35, consumptionLitresPer100Km: 5,
  };
  const refuel = { recordedAt: anchorDate, volumeLitres: 20, totalPrice: 90 };
  const stats = summarize([drive], [refuel], { periodType: "month", anchorDate, displayUnits });

  expect(stats).toMatchObject({
    distance: null,
    durationMinutes: null,
    driveCount: null,
    fuelUsed: null,
    averageConsumption: null,
    consumptionRange: null,
  });
});

test("converts driving totals and the weighted consumption to US Display units", () => {
  const stats = summarize(
    [
      { recordedAt: anchorDate, distanceKm: 20, durationMinutes: 35, consumptionLitresPer100Km: 5 },
      { recordedAt: anchorDate, distanceKm: 80, durationMinutes: 75, consumptionLitresPer100Km: 10 },
    ],
    [],
    { periodType: "month", anchorDate, displayUnits: unitsForPreset("us").displayUnits },
  );

  expect(stats.distance).toBeCloseTo(62.1371, 4);
  expect(stats.fuelUsed).toBeCloseTo(2.37755, 4);
  expect(stats.averageConsumption).toBeCloseTo(26.13495, 4);
  expect(stats.consumptionRange?.min).toBeCloseTo(23.52146, 4);
  expect(stats.consumptionRange?.max).toBeCloseTo(47.04292, 4);
});
