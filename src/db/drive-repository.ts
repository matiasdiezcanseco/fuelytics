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
