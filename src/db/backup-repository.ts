import { count } from "drizzle-orm";
import type { BackupData } from "../domain";
import { listVehicles, loadSettings } from "./app-repository";
import type { Database } from "./database";
import { drives, refuels, settings, vehicles } from "./schema";

export function readBackupData(db: Database): BackupData {
  return db.transaction((tx) => ({
    vehicles: listVehicles(tx),
    drives: tx.select().from(drives).all(),
    refuels: tx.select().from(refuels).all(),
    settings: loadSettings(tx),
  }));
}

export function countBackupRecords(db: Database) {
  return db.transaction((tx) => ({
    vehicles: tx.select({ total: count() }).from(vehicles).get()?.total ?? 0,
    drives: tx.select({ total: count() }).from(drives).get()?.total ?? 0,
    refuels: tx.select({ total: count() }).from(refuels).get()?.total ?? 0,
  }));
}

export type BackupCounts = ReturnType<typeof countBackupRecords>;

function* recordBatches<T>(records: T[]) {
  // Keep each insert below SQLite's bind parameter limit for wide records.
  const batchSize = 50;
  for (let start = 0; start < records.length; start += batchSize) {
    yield records.slice(start, start + batchSize);
  }
}

export function replaceBackupData(db: Database, backup: BackupData) {
  return db.transaction((tx) => {
    tx.delete(settings).run();
    tx.delete(drives).run();
    tx.delete(refuels).run();
    tx.delete(vehicles).run();

    for (const batch of recordBatches(backup.vehicles)) tx.insert(vehicles).values(batch).run();
    for (const batch of recordBatches(backup.drives)) tx.insert(drives).values(batch).run();
    for (const batch of recordBatches(backup.refuels)) tx.insert(refuels).values(batch).run();
    tx.insert(settings).values({ ...backup.settings, id: 1 }).run();

    return loadSettings(tx);
  });
}
