import { sql } from "drizzle-orm";
import type { Database } from "./database";
import { drives, vehicles } from "./schema";

export function listVehicleLastDrives(db: Pick<Database, "all">) {
  const rows = db.all<{ vehicleId: string; recordedAt: number }>(sql`
    SELECT ${drives.vehicleId} AS vehicleId, max(${drives.recordedAt}) AS recordedAt
    FROM ${drives}
    JOIN ${vehicles} ON ${drives.vehicleId} = ${vehicles.id}
    WHERE ${vehicles.archived} = 0
    GROUP BY ${drives.vehicleId}
  `);

  return new Map(rows.map(({ vehicleId, recordedAt }) => [vehicleId, new Date(recordedAt)]));
}
