import { parseDecimal } from "./index";

test("accepts either decimal separator when entering a reading", () => {
  expect([parseDecimal("8,1"), parseDecimal("8.1")]).toEqual([8.1, 8.1]);
});
