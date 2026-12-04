CREATE TABLE "notebook_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"name" varchar(40) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "notebooks" ADD COLUMN "category_id" uuid;--> statement-breakpoint
CREATE INDEX "notebook_categories_user_idx" ON "notebook_categories" ("user_id","created_at");--> statement-breakpoint
ALTER TABLE "notebook_categories" ADD CONSTRAINT "notebook_categories_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "notebooks" ADD CONSTRAINT "notebooks_category_id_notebook_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "notebook_categories"("id") ON DELETE SET NULL;