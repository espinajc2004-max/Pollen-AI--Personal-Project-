CREATE TABLE "activity" (
	"user_id" uuid,
	"day" date,
	"kind" varchar(16),
	"ref_id" uuid,
	CONSTRAINT "activity_pkey" PRIMARY KEY("user_id","day","kind","ref_id")
);
--> statement-breakpoint
ALTER TABLE "activity" ADD CONSTRAINT "activity_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
INSERT INTO "activity" ("user_id", "day", "kind", "ref_id")
SELECT "user_id", ("created_at" AT TIME ZONE 'Asia/Manila')::date, 'note', "id" FROM "notes"
UNION SELECT "user_id", ("updated_at" AT TIME ZONE 'Asia/Manila')::date, 'note', "id" FROM "notes"
UNION SELECT "user_id", ("created_at" AT TIME ZONE 'Asia/Manila')::date, 'quiz_made', "id" FROM "practices"
UNION SELECT "user_id", ("last_taken_at" AT TIME ZONE 'Asia/Manila')::date, 'quiz_taken', "id" FROM "practices" WHERE "last_taken_at" IS NOT NULL
UNION SELECT "user_id", ("created_at" AT TIME ZONE 'Asia/Manila')::date, 'cards_made', "id" FROM "flashcard_decks"
UNION SELECT "user_id", ("last_taken_at" AT TIME ZONE 'Asia/Manila')::date, 'cards_studied', "id" FROM "flashcard_decks" WHERE "last_taken_at" IS NOT NULL
ON CONFLICT DO NOTHING;
