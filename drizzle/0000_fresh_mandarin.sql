CREATE TABLE `groups` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`organization_id` text NOT NULL,
	`task_id` integer,
	`facebook_url` text NOT NULL,
	`original_name` text NOT NULL,
	`chinese_name` text,
	`region` text DEFAULT '全越南／未明確' NOT NULL,
	`category` text DEFAULT '越南投資／房地產' NOT NULL,
	`member_count` integer,
	`visibility` text,
	`source_keyword` text,
	`discovered_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `idx_groups_org_url` ON `groups` (`organization_id`,`facebook_url`);--> statement-breakpoint
CREATE TABLE `tasks` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`organization_id` text NOT NULL,
	`name` text NOT NULL,
	`keywords` text NOT NULL,
	`region` text DEFAULT '全越南' NOT NULL,
	`target_count` integer DEFAULT 1000 NOT NULL,
	`status` text DEFAULT 'queued' NOT NULL,
	`created_at` integer NOT NULL
);
