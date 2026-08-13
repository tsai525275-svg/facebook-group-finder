CREATE TABLE `organizations` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`plan` text DEFAULT 'standard' NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`expires_at` integer,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`expires_at` integer NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_sessions_user` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`organization_id` text NOT NULL,
	`username` text NOT NULL,
	`password_hash` text NOT NULL,
	`password_salt` text NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`enabled` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_users_username` ON `users` (`username`);--> statement-breakpoint
CREATE INDEX `idx_users_org` ON `users` (`organization_id`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`organization_id` text NOT NULL,
	`task_id` integer,
	`facebook_url` text NOT NULL,
	`original_name` text NOT NULL,
	`chinese_name` text,
	`region` text DEFAULT '全越南／未明確' NOT NULL,
	`category` text DEFAULT '其他' NOT NULL,
	`member_count` integer,
	`visibility` text,
	`activity` text,
	`source_keyword` text,
	`discovered_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_groups`("id", "organization_id", "task_id", "facebook_url", "original_name", "chinese_name", "region", "category", "member_count", "visibility", "activity", "source_keyword", "discovered_at") SELECT "id", "organization_id", "task_id", "facebook_url", "original_name", "chinese_name", "region", "category", "member_count", "visibility", "activity", "source_keyword", "discovered_at" FROM `groups`;--> statement-breakpoint
DROP TABLE `groups`;--> statement-breakpoint
ALTER TABLE `__new_groups` RENAME TO `groups`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `idx_groups_org_url` ON `groups` (`organization_id`,`facebook_url`);--> statement-breakpoint
CREATE INDEX `idx_groups_org_members` ON `groups` (`organization_id`,`member_count`);--> statement-breakpoint
ALTER TABLE `tasks` ADD `user_id` text NOT NULL;--> statement-breakpoint
ALTER TABLE `tasks` ADD `expanded_keywords` text;--> statement-breakpoint
ALTER TABLE `tasks` ADD `found_count` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `tasks` ADD `updated_at` integer NOT NULL;--> statement-breakpoint
CREATE INDEX `idx_tasks_org_created` ON `tasks` (`organization_id`,`created_at`);