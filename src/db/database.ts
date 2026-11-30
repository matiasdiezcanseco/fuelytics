import { drizzle } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { useSQLiteContext, type SQLiteDatabase } from "expo-sqlite";
import migrations from "../../drizzle/migrations";
import * as schema from "./schema";

export function createDatabase(sqlite: SQLiteDatabase) {
  return drizzle(sqlite, { schema });
}

export function useDatabase() {
  return createDatabase(useSQLiteContext());
}

export type Database = ReturnType<typeof createDatabase>;

export async function initializeDatabase(sqlite: SQLiteDatabase) {
  await sqlite.execAsync("PRAGMA foreign_keys = ON;");
  await migrate(createDatabase(sqlite), migrations);
}
