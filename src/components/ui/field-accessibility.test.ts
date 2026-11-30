import { inputAccessibilityLabel, unitChipAccessibilityLabel } from "./field-accessibility";

it("announces the calculated placeholder for an empty input", () => {
  expect(inputAccessibilityLabel("Driving minutes", "", "05", true)).toBe("Driving minutes, calculated 05");
});

it("announces a field label by itself when the input has a typed value", () => {
  expect(inputAccessibilityLabel("Driving minutes", "15", undefined, false)).toBe("Driving minutes");
});

it("announces the unit name and current selection in an editable chip", () => {
  expect(unitChipAccessibilityLabel("L/100 km", "Consumption unit")).toBe("Consumption unit: L/100 km. Change");
});
