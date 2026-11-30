import * as domain from "./index";

test("replaces an archived Active Vehicle with the earliest available Vehicle", () => {
  expect(domain.resolveActiveVehicleId([
    { id: "corolla", archived: true },
    { id: "rav4", archived: false },
    { id: "yaris", archived: false },
  ], "corolla")).toBe("rav4");
});

test("keeps the selected Active Vehicle when an earlier Vehicle is unarchived", () => {
  expect(domain.resolveActiveVehicleId([
    { id: "corolla", archived: false },
    { id: "rav4", archived: false },
  ], "rav4")).toBe("rav4");
});

test.each([
  { action: "archiving", vehicles: [{ id: "corolla", archived: true }] },
  { action: "deleting", vehicles: [] },
])(
  "requires setup after $action the last available Vehicle",
  ({ vehicles }) => {
    expect(domain.resolveActiveVehicleId(vehicles, "corolla")).toBeNull();
  },
);

test("saves a name on its own and clears blank optional details", () => {
  expect(domain.completeVehicleDetails({
    name: " Corolla ",
    make: "",
    model: " ",
    year: "",
    plate: "",
  })).toEqual({
    details: { name: "Corolla", make: null, model: null, year: null, plate: null },
    errors: {},
  });
});

test("requires a name for a Vehicle", () => {
  expect(domain.completeVehicleDetails({
    name: " ",
    make: "Toyota",
    model: "Corolla",
    year: "2020",
    plate: "",
  })).toEqual({
    details: null,
    errors: { name: "Enter a Vehicle name." },
  });
});

test("rejects a year entered with a fractional part", () => {
  expect(domain.completeVehicleDetails({
    name: "Corolla",
    make: "",
    model: "",
    year: "2020.5",
    plate: "",
  })).toEqual({
    details: null,
    errors: { year: "Enter a four-digit year." },
  });
});

test("normalizes the optional details for storage", () => {
  expect(domain.completeVehicleDetails({
    name: "Corolla",
    make: " Toyota ",
    model: " Corolla ",
    year: " 2020 ",
    plate: " ABC123 ",
  }).details).toEqual({
    name: "Corolla",
    make: "Toyota",
    model: "Corolla",
    year: 2020,
    plate: "ABC123",
  });
});
