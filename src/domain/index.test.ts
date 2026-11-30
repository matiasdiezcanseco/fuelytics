import { parseDecimal } from "./index";

test("accepts either decimal separator when entering a reading", () => {
  expect([parseDecimal("8,1"), parseDecimal("8.1")]).toEqual([8.1, 8.1]);
});

test.each(["", "1,2.3", "1e3", "8 km", "Infinity"])("rejects %j as a Drive reading", (value) => {
  expect(parseDecimal(value)).toBeNull();
});
