import { completeDrive, driveInputForEdit, unitsForPreset } from "./index";

const metric = unitsForPreset("metric").inputUnits;

test("editing distance recalculates a Drive's previously calculated average speed", () => {
  const original = {
    distanceKm: 42,
    durationMinutes: 60,
    speedKmh: 42,
    consumptionLitresPer100Km: 8,
    acOn: false,
    calculatedField: "speed",
  } as const;
  const edit = driveInputForEdit(original, metric);
  expect(completeDrive({ ...edit, distance: 50 }, metric).drive).toEqual({
    ...original,
    distanceKm: 50,
    speedKmh: 50,
  });
});

test.each([
  [{ distance: 42, durationMinutes: 60 }, "speed"],
  [{ distance: 42, speed: 42 }, "duration"],
  [{ durationMinutes: 60, speed: 42 }, "distance"],
] as const)("fills in the missing trip reading from %j", (trip, calculatedField) => {
  expect(completeDrive({ ...trip, consumption: 8, acOn: true }, metric).drive).toEqual({
    distanceKm: 42,
    durationMinutes: 60,
    speedKmh: 42,
    consumptionLitresPer100Km: 8,
    acOn: true,
    calculatedField,
  });
});

test.each([
  [{ distance: 42, consumption: 8, acOn: false }, "trip"],
  [{ distance: 42, speed: 42, acOn: false }, "consumption"],
  [{ distance: 42, speed: 42, consumption: 8 }, "acOn"],
  [{ distance: 42, durationMinutes: 0, speed: 42, consumption: 8, acOn: false }, "duration"],
  [{ distance: -42, durationMinutes: 60, speed: 42, consumption: 8, acOn: false }, "distance"],
  [{ distance: 42, durationMinutes: 60, speed: NaN, consumption: 8, acOn: false }, "speed"],
  [{ distance: 42, speed: 42, consumption: 0, acOn: false }, "consumption"],
] as const)("blocks saving invalid or missing readings in %j", (input, field) => {
  const result = completeDrive(input, metric);
  expect(result.drive).toBeNull();
  expect(result.errors[field]).toBeDefined();
});

test("keeps three manually entered trip readings and converts them to stored units", () => {
  const us = unitsForPreset("us").inputUnits;
  const { drive } = completeDrive(
    { distance: 10, durationMinutes: 30, speed: 25, consumption: 30, acOn: false },
    us,
  );

  expect(drive).toEqual({
    distanceKm: 16.09344,
    durationMinutes: 30,
    speedKmh: 40.2336,
    consumptionLitresPer100Km: expect.closeTo(7.840486, 5),
    acOn: false,
    calculatedField: null,
  });
});

test.each([1.9, 40.1])("warns about %s L/100 km and high speed while allowing a save", (consumption) => {
  const result = completeDrive(
    { distance: 42, speed: 201, consumption, acOn: false },
    metric,
  );
  expect(result.warnings).toEqual({
    consumption: expect.any(String),
    speed: expect.any(String),
  });
  expect(result.drive).not.toBeNull();
});

test.each([
  ["mpg", 4, "5.9 to 117.6 mpg"],
  ["km/L", 1, "2.5 to 50 km/L"],
  ["km/gal", 4, "9.5 to 189.3 km/gal"],
] as const)("expresses Drive warnings in %s and mph", (unit, consumption, range) => {
  const us = unitsForPreset("us").inputUnits;
  const result = completeDrive(
    { distance: 42, speed: 125, consumption, acOn: false },
    { ...us, consumption: unit },
  );
  expect(result.warnings).toEqual({
    consumption: `Consumption is outside the usual range of ${range}.`,
    speed: "Average speed is above 124.3 mph.",
  });
  expect(result.drive).not.toBeNull();
});

test.each([2, 40])("does not warn at %s L/100 km and 200 km/h", (consumption) => {
  const result = completeDrive({ distance: 42, speed: 200, consumption, acOn: false }, metric);
  expect(result.warnings).toEqual({});
});

test("previews fuel used from distance and consumption while the trip is incomplete", () => {
  const result = completeDrive({ distance: 42.6, consumption: 7.8 }, metric);
  expect(result.fuelUsedLitres).toBeCloseTo(3.3228, 4);
  expect(result.drive).toBeNull();
});

test("previews the calculated speed before consumption is entered", () => {
  const result = completeDrive({ distance: 42.6, durationMinutes: 65 }, metric);
  expect(result.calculatedField).toBe("speed");
  expect(result.trip.speedKmh).toBeCloseTo(39.323, 3);
  expect(result.fuelUsedLitres).toBeNull();
});
