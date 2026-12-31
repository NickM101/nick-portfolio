CREATE TABLE `authors` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`role` text DEFAULT '' NOT NULL,
	`bio` text DEFAULT '' NOT NULL,
	`credentials` text DEFAULT '' NOT NULL,
	`url` text,
	`same_as` text DEFAULT '[]' NOT NULL,
	`verified` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `articles` ADD `workflow_state` text DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `hero_caption` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `hero_credit` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `transcript_url` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `embargo_until` integer;--> statement-breakpoint
ALTER TABLE `articles` ADD `expires_at` integer;--> statement-breakpoint
ALTER TABLE `articles` ADD `last_reviewed_at` integer;--> statement-breakpoint
ALTER TABLE `articles` ADD `canonical_url` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `seo_keywords` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `robots_index` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `robots_follow` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `max_snippet` integer;--> statement-breakpoint
ALTER TABLE `articles` ADD `max_image_preview` text DEFAULT 'large' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `og_title` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `og_description` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `og_image` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `twitter_card` text DEFAULT 'summary_large_image' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `schema_type` text DEFAULT 'Article' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `alternative_headline` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `about_entities` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `mentions_entities` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `publisher_name` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `publisher_logo` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `content_type` text DEFAULT 'blog' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `locale` text DEFAULT 'en-US' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `translation_group_id` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `machine_translated` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `disclosure_type` text DEFAULT 'editorial' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `forward_looking` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `jurisdiction_restrictions` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `author_id` text DEFAULT 'owner' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `reviewer_id` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `approved_at` integer;--> statement-breakpoint
ALTER TABLE `articles` ADD `approval_notes` text;--> statement-breakpoint
ALTER TABLE `articles` ADD `business_unit` text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE `articles` ADD `region` text DEFAULT '' NOT NULL;--> statement-breakpoint
UPDATE `articles` SET `workflow_state` = `status` WHERE `status` IN ('published', 'scheduled');
--> statement-breakpoint
UPDATE `articles` SET `workflow_state` = 'archived', `status` = 'archived' WHERE `status` = 'archived';
--> statement-breakpoint
UPDATE `articles` SET `canonical_url` = '/writing/' || `slug` WHERE `canonical_url` IS NULL;
--> statement-breakpoint
UPDATE `articles` SET `approved_at` = COALESCE(`published_at`, `updated_at`), `reviewer_id` = COALESCE(`reviewer_id`, 'owner') WHERE `status` IN ('published', 'scheduled') AND (`approved_at` IS NULL OR `reviewer_id` IS NULL);
