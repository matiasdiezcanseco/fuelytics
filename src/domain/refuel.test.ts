import { completeRefuel, refuelInputForEdit, unitsForPreset } from "./index";

const gallons = unitsForPreset("metric").inputUnits;

test("editing a Refuel in Gallons recalculates its previously calculated total", () => {
  const original = {
    volumeLitres: 15.141647136,
    totalPrice: 74,
    pricePerGallon: 18.5,
    calculatedField: "totalPrice",
  } as const;
  const edit = refuelInputForEdit(original, gallons);
  expect(edit.volume).toBeCloseTo(4);
  expect(completeRefuel({ ...edit, pricePerGallon: 20 }, gallons).refuel).toEqual({
    ...original,
    totalPrice: 80,
    pricePerGallon: 20,
  });
});

test("works out the price per Gallon from the pump volume and total", () => {
  expect(completeRefuel({ volume: 4, totalPrice: 74 }, gallons).refuel).toEqual({
    volumeLitres: expect.closeTo(15.141647136, 8),
    totalPrice: 74,
    pricePerGallon: 18.5,
    calculatedField: "pricePerGallon",
  });
});

test("works out the total using a volume entered in litres", () => {
  const result = completeRefuel({ volume: 20, pricePerGallon: 18.5 }, { ...gallons, volume: "L" });
  expect(result.refuel).toEqual({
    volumeLitres: 20,
    totalPrice: expect.closeTo(97.74366, 5),
    pricePerGallon: 18.5,
    calculatedField: "totalPrice",
  });
});

test("works out the stored volume from the receipt prices", () => {
  expect(completeRefuel({ totalPrice: 74, pricePerGallon: 18.5 }, gallons).refuel).toEqual({
    volumeLitres: expect.closeTo(15.141647136, 8),
    totalPrice: 74,
    pricePerGallon: 18.5,
    calculatedField: "volume",
  });
});

test.each([
  [{ totalPrice: 74 }, "purchase"],
  [{ volume: 0, totalPrice: 74, pricePerGallon: 18.5 }, "volume"],
  [{ volume: 4, totalPrice: -74 }, "totalPrice"],
  [{ volume: 4, totalPrice: 74, pricePerGallon: NaN }, "pricePerGallon"],
  [{ volume: 4, pricePerGallon: Number.MAX_VALUE }, "totalPrice"],
] as const)("blocks saving a missing or invalid amount in %j", (input, field) => {
  const result = completeRefuel(input, gallons);
  expect(result.refuel).toBeNull();
  expect(result.errors[field]).toEqual(expect.any(String));
});

test("keeps all three pump readings when they were entered manually", () => {
  expect(completeRefuel({ volume: 20, totalPrice: 100, pricePerGallon: 18.5 }, { volume: "L" }).refuel).toEqual({
    volumeLitres: 20,
    totalPrice: 100,
    pricePerGallon: 18.5,
    calculatedField: null,
  });
});

test.each([[185, "above"], [6, "below"], [22.21, "above"], [14.79, "below"]] as const)(
  "warns that %s per Gallon is far %s the recent price while allowing a save",
  (pricePerGallon, direction) => {
    const result = completeRefuel({ volume: 4, totalPrice: 4 * pricePerGallon }, gallons, 18.5);
    expect(result.warning).toBe(direction);
    expect(result.refuel).toEqual(expect.objectContaining({ pricePerGallon }));
  },
);

test.each([undefined, 0, 15, 22.5])("does not warn about 18 per Gallon with a recent price of %s", (recentPrice) => {
  const result = completeRefuel({ volume: 4, pricePerGallon: 18 }, gallons, recentPrice);
  expect(result.warning).toBeNull();
});
