/// <reference types="node" />
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import type { SQLWrapper } from "drizzle-orm";
import { SQLiteSyncDialect } from "drizzle-orm/sqlite-core";
import { listVehicleLastDrives } from "./vehicle-last-drives";

test("looks up the latest recorded Drive for each vehicle that appears in the switcher", () => {
  const sqlite = new DatabaseSync(":memory:");
  try {
    sqlite.exec(`
      CREATE TABLE vehicles (id TEXT, archived INTEGER);
      CREATE TABLE drives (vehicle_id TEXT, recorded_at INTEGER);
      INSERT INTO vehicles VALUES ('active', 0), ('other', 0), ('new', 0), ('archived', 1);
      INSERT INTO drives VALUES ('active', 3000), ('active', 1000), ('other', 2000), ('archived', 4000);
    `);
    const dialect = new SQLiteSyncDialect();
    const db = {
      all<T>(statement: SQLWrapper | string): T[] {
        const query = typeof statement === "string"
          ? { sql: statement, params: [] }
          : dialect.sqlToQuery(statement.getSQL());
        return sqlite.prepare(query.sql).all(...query.params as SQLInputValue[]) as T[];
      },
    };

    expect(listVehicleLastDrives(db)).toEqual(new Map([
      ["active", new Date(3000)],
      ["other", new Date(2000)],
    ]));

    sqlite.exec("DELETE FROM drives WHERE recorded_at = 3000");
    expect(listVehicleLastDrives(db).get("active")).toEqual(new Date(1000));
  } finally {
    sqlite.close();
  }
});
