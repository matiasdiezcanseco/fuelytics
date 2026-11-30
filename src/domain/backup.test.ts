import { parseBackup, serializeBackup } from "./index";

const timestamp = new Date("2026-11-02T12:34:56.789Z");
const fixture = {
  vehicles: [
    {
      id: "car-1", name: "Corolla", make: "Toyota", model: null, year: 2020, plate: null,
      archived: false, createdAt: timestamp.toISOString(),
    },
    {
      id: "car-2", name: "Yaris", make: null, model: null, year: null, plate: null,
      archived: true, createdAt: timestamp.toISOString(),
    },
  ],
  drives: [{
    id: "drive-1", vehicleId: "car-1", recordedAt: timestamp.toISOString(),
    distanceKm: 25, durationMinutes: 30, speedKmh: 50, consumptionLitresPer100Km: 8,
    acOn: false, calculatedField: "speed", createdAt: timestamp.toISOString(),
    updatedAt: timestamp.toISOString(),
  }],
  refuels: [{
    id: "refuel-1", vehicleId: "car-2", recordedAt: timestamp.toISOString(),
    volumeLitres: 18.92705892, totalPrice: 65, pricePerGallon: 13,
    calculatedField: null, createdAt: timestamp.toISOString(), updatedAt: timestamp.toISOString(),
  }],
  settings: {
    displayUnits: { distance: "km", volume: "L", consumption: "km/L", speed: "km/h" },
    inputUnits: { distance: "mi", volume: "gal", consumption: "mpg", speed: "mph" },
    currency: "USD",
    activeVehicleId: "car-1",
  },
} as const;

test("exports a versioned Backup and restores all records at their original precision", () => {
  const data = {
    vehicles: fixture.vehicles.map((row) => ({ ...row, createdAt: timestamp })),
    drives: fixture.drives.map((row) => ({
      ...row, recordedAt: timestamp, createdAt: timestamp, updatedAt: timestamp,
    })),
    refuels: fixture.refuels.map((row) => ({
      ...row, recordedAt: timestamp, createdAt: timestamp, updatedAt: timestamp,
    })),
    settings: fixture.settings,
  };
  const contents = serializeBackup(data, timestamp);

  expect(JSON.parse(contents)).toEqual({
    ...fixture,
    version: 1,
    exportedAt: "2026-11-02T12:34:56.789Z",
  });
  expect(parseBackup(contents)).toEqual({
    ...data,
    version: 1,
    exportedAt: timestamp,
  });
});

test("rejects a Backup from an unsupported version", () => {
  const contents = JSON.stringify({ ...fixture, version: 2, exportedAt: timestamp });
  expect(() => parseBackup(contents)).toThrow("Backup format version 2 is unsupported");
});

test("rejects a Backup with malformed records", () => {
  const drives = [{ ...fixture.drives[0], distanceKm: "25" }];
  const contents = JSON.stringify({ ...fixture, version: 1, exportedAt: timestamp, drives });
  expect(() => parseBackup(contents)).toThrow("The file is not a valid Fuelytics Backup.");
});

test.each([
  { drives: [{ ...fixture.drives[0], vehicleId: "missing" }] },
  { refuels: [{ ...fixture.refuels[0], vehicleId: "missing" }] },
  { vehicles: [fixture.vehicles[0], fixture.vehicles[0]] },
  { settings: { ...fixture.settings, activeVehicleId: "car-2" } },
])("rejects a Backup with inconsistent Vehicle relationships (%#)", (changes) => {
  const contents = JSON.stringify({ ...fixture, version: 1, exportedAt: timestamp, ...changes });
  expect(() => parseBackup(contents)).toThrow("The file is not a valid Fuelytics Backup.");
});
