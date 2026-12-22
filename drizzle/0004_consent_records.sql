ALTER TABLE `bookings` ADD `health_consent_at` text;--> statement-breakpoint
ALTER TABLE `users` ADD `privacy_ack_at` text;--> statement-breakpoint
ALTER TABLE `users` ADD `privacy_version` text;--> statement-breakpoint
ALTER TABLE `users` ADD `parent_declaration_at` text;--> statement-breakpoint
ALTER TABLE `waitlist` ADD `health_consent_at` text;