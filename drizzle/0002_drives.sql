CREATE TABLE `drives` (
	`id` text PRIMARY KEY NOT NULL,
	`vehicle_id` text NOT NULL,
	`recorded_at` integer NOT NULL,
	`distance_km` real NOT NULL,
	`duration_minutes` real NOT NULL,
	`speed_kmh` real NOT NULL,
	`consumption_litres_per_100_km` real NOT NULL,
	`ac_on` integer NOT NULL,
	`calculated_field` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `drives_vehicle_recorded_at` ON `drives` (`vehicle_id`,`recorded_at`);