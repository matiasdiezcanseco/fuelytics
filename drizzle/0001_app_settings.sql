CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`display_units` text NOT NULL,
	`input_units` text NOT NULL,
	`currency` text NOT NULL,
	`active_vehicle_id` text,
	FOREIGN KEY (`active_vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "settings_single_row" CHECK("settings"."id" = 1)
);
