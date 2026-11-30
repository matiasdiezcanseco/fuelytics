import type { UnitPreferences, UnitPreset } from "./units";

export type Settings = UnitPreferences & {
  currency: "PEN" | "USD";
  activeVehicleId: string | null;
};

export type SetupInput = {
  vehicleName: string;
  currency: Settings["currency"];
  preset: UnitPreset;
};
