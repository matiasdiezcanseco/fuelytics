import { and, eq, sql } from "drizzle-orm";
import {
  unitsForPreset,
  updateUnitPreferences,
  type UnitPreferences,
  type UnitPreset,
  type Units,
} from "../domain";
import type { Database } from "./database";
import { settings, vehicles } from "./schema";

export type Settings = Omit<typeof settings.$inferSelect, "id">;

type Connection = Pick<Database, "select" | "insert">;

export function listVehicles(db: Connection) {
  return db.select().from(vehicles).orderBy(vehicles.createdAt, vehicles.id).all();
}

export function loadSettings(db: Connection): Settings {
  const row = db.select().from(settings).where(eq(settings.id, 1)).get();
  const available = listVehicles(db).filter((vehicle) => !vehicle.archived);
  const activeVehicleId =
    available.find((vehicle) => vehicle.id === row?.activeVehicleId)?.id ??
    available[0]?.id ??
    null;

  if (!row) {
    return { ...unitsForPreset("metric"), currency: "PEN", activeVehicleId };
  }

  return {
    displayUnits: row.displayUnits,
    inputUnits: row.inputUnits,
    currency: row.currency,
    activeVehicleId,
  };
}

function saveSettings(db: Connection, updatedSettings: Settings): Settings {
  db.insert(settings)
    .values({ id: 1, ...updatedSettings })
    .onConflictDoUpdate({ target: settings.id, set: updatedSettings })
    .run();

  return updatedSettings;
}

export type SettingsPreferenceChange =
  | { group: keyof UnitPreferences; units: Partial<Units> }
  | Pick<Settings, "currency">;

export function updateSettingsPreferences(db: Database, change: SettingsPreferenceChange): Settings {
  return db.transaction((tx) => {
    const current = loadSettings(tx);
    const updated = "group" in change
      ? updateUnitPreferences(current, change.group, change.units)
      : change;

    return saveSettings(tx, { ...current, ...updated });
  });
}

export type SetupInput = {
  vehicleName: string;
  currency: Settings["currency"];
  preset: UnitPreset;
};

export function completeSetup(db: Database, input: SetupInput): Settings {
  const name = input.vehicleName.trim();
  if (!name) throw new Error("Enter a Vehicle name.");

  return db.transaction((tx) => {
    const existing = tx
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(eq(vehicles.archived, false))
      .limit(1)
      .get();
    if (existing) throw new Error("Setup is already complete.");

    const vehicle = tx
      .insert(vehicles)
      .values({ id: sql`lower(hex(randomblob(16)))`, name, createdAt: new Date() })
      .returning({ id: vehicles.id })
      .get();

    return saveSettings(tx, {
      ...unitsForPreset(input.preset),
      currency: input.currency,
      activeVehicleId: vehicle.id,
    });
  });
}

export function selectActiveVehicle(db: Database, id: string): Settings {
  return db.transaction((tx) => {
    const vehicle = tx
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(and(eq(vehicles.id, id), eq(vehicles.archived, false)))
      .get();
    if (!vehicle) throw new Error("This Vehicle is unavailable.");

    return saveSettings(tx, { ...loadSettings(tx), activeVehicleId: vehicle.id });
  });
}
