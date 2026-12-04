ALTER TABLE "notes" ADD COLUMN "position" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE "notes" SET "position" = "ordered"."n" FROM (SELECT "id", (row_number() OVER (PARTITION BY "notebook_id", "parent_id" ORDER BY "updated_at" DESC) - 1)::integer AS "n" FROM "notes") AS "ordered" WHERE "notes"."id" = "ordered"."id";
