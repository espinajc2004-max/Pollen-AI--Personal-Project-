CREATE TABLE "notebooks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"title" varchar(60) NOT NULL,
	"color" varchar(16) DEFAULT 'blue' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "notes" ADD COLUMN "notebook_id" uuid;--> statement-breakpoint
INSERT INTO "notebooks" ("user_id", "title") SELECT DISTINCT "user_id", 'My notes' FROM "notes";--> statement-breakpoint
UPDATE "notes" SET "notebook_id" = "notebooks"."id" FROM "notebooks" WHERE "notebooks"."user_id" = "notes"."user_id";--> statement-breakpoint
ALTER TABLE "notes" ALTER COLUMN "notebook_id" SET NOT NULL;--> statement-breakpoint
CREATE INDEX "notebooks_user_idx" ON "notebooks" ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "notes_notebook_updated_idx" ON "notes" ("notebook_id","updated_at" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "notebooks" ADD CONSTRAINT "notebooks_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_notebook_id_notebooks_id_fkey" FOREIGN KEY ("notebook_id") REFERENCES "notebooks"("id") ON DELETE CASCADE;