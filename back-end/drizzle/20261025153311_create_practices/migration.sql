CREATE TYPE "practice_answer_mode" AS ENUM('once', 'review');--> statement-breakpoint
CREATE TYPE "practice_difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TABLE "practice_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"name" varchar(30) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "practices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"category_id" uuid,
	"title" varchar(255) NOT NULL,
	"questions" jsonb NOT NULL,
	"difficulty" "practice_difficulty" NOT NULL,
	"answer_mode" "practice_answer_mode" NOT NULL,
	"time_per_question" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX "practice_categories_user_name_unique" ON "practice_categories" ("user_id",lower("name"));--> statement-breakpoint
CREATE INDEX "practices_user_created_idx" ON "practices" ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
ALTER TABLE "practice_categories" ADD CONSTRAINT "practice_categories_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "practices" ADD CONSTRAINT "practices_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "practices" ADD CONSTRAINT "practices_category_id_practice_categories_id_fkey" FOREIGN KEY ("category_id") REFERENCES "practice_categories"("id") ON DELETE SET NULL;