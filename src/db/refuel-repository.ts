import { and, desc, eq, sql } from "drizzle-orm";
import type { CompletedRefuel } from "../domain";
import type { Database } from "./database";
import { refuels, vehicles } from "./schema";

export type Refuel = typeof refuels.$inferSelect;
export type NewRefuel = CompletedRefuel & Pick<Refuel, "vehicleId" | "recordedAt">;

export function listRefuels(db: Database, vehicleId: string) {
  return db
    .select()
    .from(refuels)
    .where(eq(refuels.vehicleId, vehicleId))
    .orderBy(desc(refuels.recordedAt), desc(refuels.createdAt), desc(refuels.id))
    .all();
}

export function createRefuel(db: Database, input: NewRefuel) {
  return db.transaction((tx) => {
    const vehicle = tx
      .select({ id: vehicles.id })
      .from(vehicles)
      .where(and(eq(vehicles.id, input.vehicleId), eq(vehicles.archived, false)))
      .get();
    if (!vehicle) throw new Error("This Vehicle is unavailable.");

    const now = new Date();
    tx.insert(refuels)
      .values({ ...input, id: sql`lower(hex(randomblob(16)))`, createdAt: now, updatedAt: now })
      .run();
  });
}

export function updateRefuel(db: Database, id: string, { vehicleId, ...changes }: NewRefuel) {
  const result = db.update(refuels)
    .set({ ...changes, updatedAt: new Date() })
    .where(and(eq(refuels.id, id), eq(refuels.vehicleId, vehicleId)))
    .run();
  if (result.changes === 0) throw new Error("This Refuel is unavailable.");
}

export function deleteRefuel(db: Database, { id, vehicleId }: Pick<Refuel, "id" | "vehicleId">) {
  db.delete(refuels)
    .where(and(eq(refuels.id, id), eq(refuels.vehicleId, vehicleId)))
    .run();
}
