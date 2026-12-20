CREATE TABLE `parent_accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`full_name` text NOT NULL,
	`email` text NOT NULL,
	`phone` text NOT NULL,
	`cpf_salt` text NOT NULL,
	`cpf_hash` text NOT NULL,
	`birth_date` text NOT NULL,
	`city` text NOT NULL,
	`state` text NOT NULL,
	`relationship` text NOT NULL,
	`children_count` integer NOT NULL,
	`child_age_band` text NOT NULL,
	`password_salt` text NOT NULL,
	`password_hash` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `parent_accounts_email_unique` ON `parent_accounts` (`email`);--> statement-breakpoint
CREATE INDEX `parent_accounts_email_idx` ON `parent_accounts` (`email`);