import { sql } from "drizzle-orm";
import { check, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Units } from "../domain";

export const vehicles = sqliteTable("vehicles", {
  id: text("id").primaryKey().notNull(),
  name: text("name").notNull(),
  make: text("make"),
  model: text("model"),
  year: integer("year"),
  plate: text("plate"),
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const settings = sqliteTable(
  "settings",
  {
    id: integer("id").primaryKey(),
    displayUnits: text("display_units", { mode: "json" }).$type<Units>().notNull(),
    inputUnits: text("input_units", { mode: "json" }).$type<Units>().notNull(),
    currency: text("currency", { enum: ["PEN", "USD"] }).notNull(),
    activeVehicleId: text("active_vehicle_id").references(() => vehicles.id, {
      onDelete: "set null",
    }),
  },
  (table) => [check("settings_single_row", sql`${table.id} = 1`)],
);
