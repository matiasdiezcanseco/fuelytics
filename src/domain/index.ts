export function parseDecimal(input: string): number | null {
  const decimal = input.trim().replace(",", ".");
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal)) {
    return null;
  }

  const value = Number(decimal);
  return Number.isFinite(value) ? value : null;
}

export * from "./units";
export * from "./settings";
export * from "./drive";
export * from "./summary";
export * from "./refuel";
export * from "./vehicle";
export * from "./backup";
