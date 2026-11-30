CREATE TABLE `refuels` (
	`id` text PRIMARY KEY NOT NULL,
	`vehicle_id` text NOT NULL,
	`recorded_at` integer NOT NULL,
	`volume_litres` real NOT NULL,
	`total_price` real NOT NULL,
	`price_per_gallon` real NOT NULL,
	`calculated_field` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `refuels_vehicle_recorded_at` ON `refuels` (`vehicle_id`,`recorded_at`);