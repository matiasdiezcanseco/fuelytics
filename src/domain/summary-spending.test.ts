import { summarize, unitsForPreset } from "./index";

const anchorDate = new Date(2026, 10, 18, 12);
const { displayUnits } = unitsForPreset("metric");

test("summarizes fuel purchases and weights the average price by volume", () => {
  const stats = summarize(
    [],
    [
      { recordedAt: anchorDate, volumeLitres: 3.785411784, totalPrice: 23 },
      { recordedAt: anchorDate, volumeLitres: 11.356235352, totalPrice: 57 },
    ],
    { periodType: "month", anchorDate, displayUnits },
  );

  expect(stats).toMatchObject({
    spending: { refuelCount: 2, totalSpent: 80, costPerDistanceUnit: null },
  });
  expect(stats.spending.fuelBought).toBeCloseTo(15.141647136);
  expect(stats.spending.averagePricePerGallon).toBeCloseTo(20);
});

test("uses the selected week's purchases and Drive miles for cost per mile in US Display units", () => {
  const sunday = new Date(2026, 10, 29, 23, 59, 59, 999);
  const monday = new Date(2026, 10, 30);
  const drive = { distanceKm: 50, durationMinutes: 60, consumptionLitresPer100Km: 8 };
  const stats = summarize(
    [{ ...drive, recordedAt: sunday }, { ...drive, recordedAt: monday }],
    [
      { recordedAt: sunday, volumeLitres: 7.570823568, totalPrice: 60 },
      { recordedAt: monday, volumeLitres: 3.785411784, totalPrice: 20 },
    ],
    { periodType: "week", anchorDate: sunday, displayUnits: unitsForPreset("us").displayUnits },
  );

  expect(stats.spending).toMatchObject({ refuelCount: 1, totalSpent: 60, fuelBought: 2 });
  expect(stats.spending.costPerDistanceUnit).toBeCloseTo(1.0203417);
  expect(stats.spending.averagePricePerGallon).toBeCloseTo(30);
});

test("a Period with Drives and no Refuels has no spending figures", () => {
  const stats = summarize(
    [{ recordedAt: anchorDate, distanceKm: 50, durationMinutes: 60, consumptionLitresPer100Km: 8 }],
    [{ recordedAt: new Date(2026, 11, 1), volumeLitres: 20, totalPrice: 60 }],
    { periodType: "month", anchorDate, displayUnits },
  );

  expect(stats.spending).toEqual({
    refuelCount: null,
    totalSpent: null,
    fuelBought: null,
    averagePricePerGallon: null,
    costPerDistanceUnit: null,
  });
});

test("cost per km prices the fuel the Drives used, not the whole tank bought", () => {
  const stats = summarize(
    [{ recordedAt: anchorDate, distanceKm: 38.7, durationMinutes: 117, consumptionLitresPer100Km: 9.4 }],
    [{ recordedAt: anchorDate, volumeLitres: 37.2, totalPrice: 188.68 }],
    { periodType: "month", anchorDate, displayUnits },
  );

  // S/ 5.07 per litre × 9.4 L/100 km, not S/ 188.68 ÷ 38.7 km.
  expect(stats.spending.costPerDistanceUnit).toBeCloseTo((188.68 / 37.2) * 0.094);
});
