ALTER TABLE "flashcard_decks" ADD COLUMN "last_score" smallint;--> statement-breakpoint
ALTER TABLE "flashcard_decks" ADD COLUMN "attempts" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "flashcard_decks" ADD COLUMN "last_taken_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "flashcard_decks" ADD COLUMN "last_marks" jsonb;--> statement-breakpoint
ALTER TABLE "flashcard_decks" ADD COLUMN "last_duration_seconds" integer;