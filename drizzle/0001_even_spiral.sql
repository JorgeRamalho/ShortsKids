CREATE TABLE `parent_favorite_videos` (
	`parent_account_id` text NOT NULL,
	`video_id` text NOT NULL,
	`created_at` text NOT NULL,
	PRIMARY KEY(`parent_account_id`, `video_id`),
	FOREIGN KEY (`parent_account_id`) REFERENCES `parent_accounts`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `parent_favorite_videos_parent_idx` ON `parent_favorite_videos` (`parent_account_id`);