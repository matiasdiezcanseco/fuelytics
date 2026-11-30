import { and, desc, eq, sql } from "drizzle-orm";
import type { CompletedDrive } from "../domain";
import type { Database } from "./database";
import { drives, vehicles } from "./schema";

export type Drive = typeof drives.$inferSelect;
export type NewDrive = CompletedDrive & Pick<Drive, "vehicleId" | "recordedAt">;

export function listDrives(db: Database, vehicleId: string) {
  return db
    .select()
    .from(drives)
    .where(eq(drives.vehicleId, vehicleId))
    .orderBy(desc(drives.recordedAt), desc(drives.createdAt), desc(drives.id))
    .all();
}

export function createDrive(db: Database, input: NewDrive) {
  return db.transaction((tx) => {
    const vehicle = tx
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(and(eq(vehicles.id, input.vehicleId), eq(vehicles.archived, false)))
      .get();
    if (!vehicle) throw new Error("This Vehicle is unavailable.");

    const now = new Date();
    tx.insert(drives)
      .values({ ...input, id: sql`lower(hex(randomblob(16)))`, createdAt: now, updatedAt: now })
      .run();
  });
}

export function updateDrive(db: Database, id: string, { vehicleId, ...changes }: NewDrive) {
  const result = db.update(drives)
    .set({ ...changes, updatedAt: new Date() })
    .where(and(eq(drives.id, id), eq(drives.vehicleId, vehicleId)))
    .run();
  if (result.changes === 0) throw new Error("This Drive is unavailable.");
}

export function deleteDrive(db: Database, { id, vehicleId }: Pick<Drive, "id" | "vehicleId">) {
  db.delete(drives)
    .where(and(eq(drives.id, id), eq(drives.vehicleId, vehicleId)))
    .run();
}
