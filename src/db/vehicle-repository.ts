import { count, eq, sql } from "drizzle-orm";
import type { VehicleDetails } from "../domain";
import { loadSettings, saveSettings } from "./app-repository";
import type { Database } from "./database";
import { drives, refuels, vehicles } from "./schema";

export type Vehicle = typeof vehicles.$inferSelect;

export function saveVehicle(
  db: Database,
  { id, details }: { id?: string; details: VehicleDetails },
) {
  return db.transaction((tx) => {
    if (id === undefined) {
      tx.insert(vehicles)
        .values({ ...details, id: sql`lower(hex(randomblob(16)))`, createdAt: new Date() })
        .run();
    } else {
      const updated = tx.update(vehicles)
        .set(details)
        .where(eq(vehicles.id, id))
        .returning({ id: vehicles.id })
        .get();
      if (!updated) throw new Error("This Vehicle is unavailable.");
    }

    return saveSettings(tx, loadSettings(tx));
  });
}

export function setVehicleArchived(db: Database, { id, archived }: { id: string; archived: boolean }) {
  return db.transaction((tx) => {
    const updated = tx.update(vehicles)
      .set({ archived })
      .where(eq(vehicles.id, id))
      .returning({ id: vehicles.id })
      .get();
    if (!updated) throw new Error("This Vehicle is unavailable.");

    return saveSettings(tx, loadSettings(tx));
  });
}

export function countVehicleEntries(db: Pick<Database, "select">, id: string) {
  return {
    drives: db.select({ count: count() }).from(drives).where(eq(drives.vehicleId, id)).get()!.count,
    refuels: db.select({ count: count() }).from(refuels).where(eq(refuels.vehicleId, id)).get()!.count,
  };
}

export type VehicleEntryCounts = ReturnType<typeof countVehicleEntries>;

export class VehicleEntryCountsChangedError extends Error {}

export function deleteVehicle(
  db: Database,
  { id, confirmedCounts }: { id: string; confirmedCounts: VehicleEntryCounts },
) {
  return db.transaction((tx) => {
    const currentCounts = countVehicleEntries(tx, id);
    if (currentCounts.drives !== confirmedCounts.drives || currentCounts.refuels !== confirmedCounts.refuels) {
      throw new VehicleEntryCountsChangedError("The number of Drives or Refuels changed. Review the updated counts.");
    }

    // Foreign keys cascade the deletion to Drives and Refuels in this transaction.
    const deleted = tx.delete(vehicles)
      .where(eq(vehicles.id, id))
      .returning({ id: vehicles.id })
      .get();
    if (!deleted) throw new Error("This Vehicle is unavailable.");

    return saveSettings(tx, loadSettings(tx));
  });
}
