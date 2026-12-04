ALTER TABLE "practices" ADD COLUMN "last_score" smallint;--> statement-breakpoint
ALTER TABLE "practices" ADD COLUMN "attempts" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "practices" ADD COLUMN "last_taken_at" timestamp with time zone;