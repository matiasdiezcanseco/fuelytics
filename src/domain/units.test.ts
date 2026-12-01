import {
  consumptionFromLitresPer100Km,
  consumptionToLitresPer100Km,
  distanceFromKm,
  distanceToKm,
  speedFromKmh,
  speedToKmh,
  updateUnitPreferences,
  unitsForPreset,
  volumeFromLitres,
  volumeToLitres,
} from "./index";

test("converts miles to stored kilometres and back", () => {
  expect(distanceToKm(10, "mi")).toBeCloseTo(16.09344);
  expect(distanceFromKm(16.09344, "mi")).toBeCloseTo(10);
  expect(distanceToKm(10, "km")).toBe(10);
});

test("converts US Gallons to stored litres and back", () => {
  expect(volumeToLitres(1, "gal")).toBeCloseTo(3.785411784, 9);
  expect(volumeFromLitres(37.85411784, "gal")).toBeCloseTo(10);
  expect(volumeFromLitres(10, "L")).toBe(10);
});

test("converts miles per hour to stored kilometres per hour and back", () => {
  expect(speedToKmh(60, "mph")).toBeCloseTo(96.56064);
  expect(speedFromKmh(96.56064, "mph")).toBeCloseTo(60);
  expect(speedFromKmh(60, "km/h")).toBe(60);
});

test("converts mpg US, km/gal and km/L to stored L/100 km and back", () => {
  const stored = consumptionToLitresPer100Km(30, "mpg");
  expect(stored).toBeCloseTo(7.8404861);
  expect(consumptionFromLitresPer100Km(stored!, "mpg")).toBeCloseTo(30);
  expect(consumptionToLitresPer100Km(12.5, "km/L")).toBe(8);
  expect(consumptionFromLitresPer100Km(8, "km/L")).toBe(12.5);
  expect(consumptionFromLitresPer100Km(8, "km/gal")).toBeCloseTo(47.32, 2);
  expect(consumptionToLitresPer100Km(consumptionFromLitresPer100Km(8, "km/gal")!, "km/gal")).toBeCloseTo(8);
});

test("returns no inverse value at zero and preserves canonical zero", () => {
  expect(consumptionFromLitresPer100Km(0, "mpg")).toBeNull();
  expect(consumptionToLitresPer100Km(0, "km/L")).toBeNull();
  expect(consumptionFromLitresPer100Km(0, "L/100 km")).toBe(0);
});

test("applies both presets with Gallons as the Refuel Input unit", () => {
  expect(unitsForPreset("metric")).toEqual({
    displayUnits: { distance: "km", volume: "L", consumption: "L/100 km", speed: "km/h" },
    inputUnits: { distance: "km", volume: "gal", consumption: "L/100 km", speed: "km/h" },
  });
  expect(unitsForPreset("us")).toEqual({
    displayUnits: { distance: "mi", volume: "gal", consumption: "mpg", speed: "mph" },
    inputUnits: { distance: "mi", volume: "gal", consumption: "mpg", speed: "mph" },
  });
});

test("changes an Input unit independently of the other Input and Display units", () => {
  const initial = unitsForPreset("metric");
  const updated = updateUnitPreferences(initial, "inputUnits", { speed: "mph" });

  expect(updated).toEqual({
    displayUnits: { distance: "km", volume: "L", consumption: "L/100 km", speed: "km/h" },
    inputUnits: { distance: "km", volume: "gal", consumption: "L/100 km", speed: "mph" },
  });
  expect(initial.inputUnits.speed).toBe("km/h");
});
