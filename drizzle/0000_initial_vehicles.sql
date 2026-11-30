CREATE TABLE `vehicles` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`make` text,
	`model` text,
	`year` integer,
	`plate` text,
	`archived` integer DEFAULT false NOT NULL,
	`created_at` integer NOT NULL
);
