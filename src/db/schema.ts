import { sql } from "drizzle-orm";
import { check, index, integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { DriveTripField, RefuelPurchaseField, Units } from "../domain";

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

export const drives = sqliteTable(
  "drives",
  {
    id: text("id").primaryKey().notNull(),
    vehicleId: text("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
    recordedAt: integer("recorded_at", { mode: "timestamp_ms" }).notNull(),
    distanceKm: real("distance_km").notNull(),
    durationMinutes: real("duration_minutes").notNull(),
    speedKmh: real("speed_kmh").notNull(),
    consumptionLitresPer100Km: real("consumption_litres_per_100_km").notNull(),
    acOn: integer("ac_on", { mode: "boolean" }).notNull(),
    calculatedField: text("calculated_field").$type<DriveTripField>(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("drives_vehicle_recorded_at").on(table.vehicleId, table.recordedAt)],
);

export const refuels = sqliteTable(
  "refuels",
  {
    id: text("id").primaryKey().notNull(),
    vehicleId: text("vehicle_id").notNull().references(() => vehicles.id, { onDelete: "cascade" }),
    recordedAt: integer("recorded_at", { mode: "timestamp_ms" }).notNull(),
    volumeLitres: real("volume_litres").notNull(),
    totalPrice: real("total_price").notNull(),
    pricePerGallon: real("price_per_gallon").notNull(),
    calculatedField: text("calculated_field").$type<RefuelPurchaseField>(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
  },
  (table) => [index("refuels_vehicle_recorded_at").on(table.vehicleId, table.recordedAt)],
);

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
