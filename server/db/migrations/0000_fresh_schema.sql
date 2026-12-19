CREATE TYPE "public"."job_status" AS ENUM('active', 'quoted', 'in_progress', 'completed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."quote_status" AS ENUM('pending', 'accepted', 'declined', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('customer', 'business');--> statement-breakpoint
CREATE TYPE "public"."verification_channel" AS ENUM('email', 'phone');--> statement-breakpoint
CREATE TYPE "public"."sp_plan" AS ENUM('free', 'promoted');--> statement-breakpoint
CREATE TYPE "public"."business_member_role" AS ENUM('owner', 'assistant');--> statement-breakpoint
CREATE TABLE "auth_rate_limits" (
	"key" varchar(255) PRIMARY KEY NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"window_started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_attachments" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer NOT NULL,
	"name" varchar(255) NOT NULL,
	"url" text NOT NULL,
	"mime_type" varchar(120) NOT NULL,
	"size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"title" varchar(180) NOT NULL,
	"category" varchar(80),
	"specialization" varchar(160),
	"description" text NOT NULL,
	"location" varchar(255),
	"budget_min" integer,
	"budget_max" integer,
	"preferred_timing" varchar(50),
	"status" "job_status" DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer,
	"sender_id" integer NOT NULL,
	"recipient_id" integer NOT NULL,
	"body" varchar(5000) NOT NULL,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer NOT NULL,
	"pro_id" integer NOT NULL,
	"amount" integer NOT NULL,
	"status" "quote_status" DEFAULT 'pending' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255),
	"email" varchar(320) NOT NULL,
	"role" "user_role" DEFAULT 'customer' NOT NULL,
	"avatar" text,
	"password" text,
	"phone" varchar(50),
	"location" varchar(255),
	"email_verified_at" timestamp with time zone,
	"phone_verified_at" timestamp with time zone,
	"marketing_opt_in" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "verification_codes" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"channel" "verification_channel" NOT NULL,
	"target" varchar(320) NOT NULL,
	"code_hash" varchar(64) NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "locations" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"town" varchar(120) NOT NULL,
	"country" varchar(10) NOT NULL,
	"region" varchar(120),
	"latitude" text NOT NULL,
	"longitude" text NOT NULL,
	"postcode" varchar(20),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "work_categories" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(120) NOT NULL,
	"slug" varchar(120) NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "work_categories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "work_services" (
	"id" serial PRIMARY KEY NOT NULL,
	"category_id" integer NOT NULL,
	"name" varchar(160) NOT NULL,
	"slug" varchar(160) NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "businesses" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"business_name" varchar(180) NOT NULL,
	"logo" text,
	"category_id" integer,
	"description" text,
	"location_id" integer,
	"location" varchar(255) NOT NULL,
	"service_radius_km" integer DEFAULT 5 NOT NULL,
	"service_ids" text DEFAULT '[]' NOT NULL,
	"years_in_business" integer,
	"website" varchar(255),
	"business_email" varchar(320),
	"owner_name" varchar(180) NOT NULL,
	"owner_email" varchar(320) NOT NULL,
	"owner_phone" varchar(50) NOT NULL,
	"license_number" varchar(120),
	"insurance_provider" varchar(180),
	"onboarding_completed_at" timestamp with time zone,
	"plan" "sp_plan" DEFAULT 'free' NOT NULL,
	"promoted_until" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "business_invites" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_id" integer NOT NULL,
	"email" varchar(320) NOT NULL,
	"name" varchar(255),
	"phone" varchar(50),
	"token_hash" varchar(64) NOT NULL,
	"member_role" "business_member_role" DEFAULT 'assistant' NOT NULL,
	"can_manage_business" boolean DEFAULT false NOT NULL,
	"can_manage_jobs" boolean DEFAULT true NOT NULL,
	"can_message" boolean DEFAULT true NOT NULL,
	"can_view_financials" boolean DEFAULT false NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"accepted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "business_members" (
	"id" serial PRIMARY KEY NOT NULL,
	"business_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"member_role" "business_member_role" DEFAULT 'assistant' NOT NULL,
	"can_manage_business" boolean DEFAULT false NOT NULL,
	"can_manage_jobs" boolean DEFAULT true NOT NULL,
	"can_message" boolean DEFAULT true NOT NULL,
	"can_view_financials" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_matches" (
	"id" serial PRIMARY KEY NOT NULL,
	"job_id" integer NOT NULL,
	"business_id" integer NOT NULL,
	"distance_km" integer,
	"score" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint

ALTER TABLE "job_attachments" ADD CONSTRAINT "job_attachments_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_recipient_id_users_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_pro_id_users_id_fk" FOREIGN KEY ("pro_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_codes" ADD CONSTRAINT "verification_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_invites" ADD CONSTRAINT "business_invites_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_members" ADD CONSTRAINT "business_members_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "business_members" ADD CONSTRAINT "business_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_matches" ADD CONSTRAINT "job_matches_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "job_matches" ADD CONSTRAINT "job_matches_business_id_businesses_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."businesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "work_services" ADD CONSTRAINT "work_services_category_id_work_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."work_categories"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_category_id_work_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."work_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "businesses" ADD CONSTRAINT "businesses_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "locations_name_index" ON "locations" USING btree ("name");--> statement-breakpoint
CREATE INDEX "locations_town_index" ON "locations" USING btree ("town");--> statement-breakpoint
CREATE INDEX "locations_country_index" ON "locations" USING btree ("country");--> statement-breakpoint
CREATE INDEX "locations_postcode_index" ON "locations" USING btree ("postcode");--> statement-breakpoint
CREATE INDEX "locations_created_at_index" ON "locations" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "work_categories_name_index" ON "work_categories" USING btree ("name");--> statement-breakpoint
CREATE INDEX "work_categories_active_index" ON "work_categories" USING btree ("is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "work_services_category_id_slug_unique" ON "work_services" USING btree ("category_id","slug");--> statement-breakpoint
CREATE INDEX "work_services_category_id_index" ON "work_services" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "work_services_name_index" ON "work_services" USING btree ("name");--> statement-breakpoint
CREATE INDEX "work_services_active_index" ON "work_services" USING btree ("is_active");--> statement-breakpoint
CREATE INDEX "businesses_user_id_index" ON "businesses" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "businesses_category_id_index" ON "businesses" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "businesses_location_id_index" ON "businesses" USING btree ("location_id");--> statement-breakpoint
CREATE INDEX "businesses_plan_index" ON "businesses" USING btree ("plan");--> statement-breakpoint
CREATE INDEX "businesses_created_at_index" ON "businesses" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "business_invites_business_id_index" ON "business_invites" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "business_invites_email_index" ON "business_invites" USING btree ("email");--> statement-breakpoint
CREATE INDEX "business_invites_token_hash_index" ON "business_invites" USING btree ("token_hash");--> statement-breakpoint
CREATE UNIQUE INDEX "business_members_user_id_unique" ON "business_members" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "business_members_business_id_user_id_unique" ON "business_members" USING btree ("business_id","user_id");--> statement-breakpoint
CREATE INDEX "business_members_business_id_index" ON "business_members" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "business_members_role_index" ON "business_members" USING btree ("member_role");
CREATE UNIQUE INDEX "job_matches_job_id_business_id_unique" ON "job_matches" USING btree ("job_id","business_id");--> statement-breakpoint
CREATE INDEX "job_matches_job_id_index" ON "job_matches" USING btree ("job_id");--> statement-breakpoint
CREATE INDEX "job_matches_business_id_index" ON "job_matches" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "job_matches_created_at_index" ON "job_matches" USING btree ("created_at");--> statement-breakpoint--> statement-breakpoint
CREATE INDEX "auth_rate_limits_expires_at_index" ON "auth_rate_limits" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "auth_rate_limits_updated_at_index" ON "auth_rate_limits" USING btree ("updated_at");--> statement-breakpoint
CREATE INDEX "job_attachments_job_id_created_at_index" ON "job_attachments" USING btree ("job_id","created_at");--> statement-breakpoint
CREATE INDEX "job_attachments_created_at_index" ON "job_attachments" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "jobs_user_id_status_created_at_index" ON "jobs" USING btree ("user_id","status","created_at");--> statement-breakpoint
CREATE INDEX "jobs_user_id_updated_at_index" ON "jobs" USING btree ("user_id","updated_at");--> statement-breakpoint
CREATE INDEX "jobs_status_created_at_index" ON "jobs" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "jobs_category_status_index" ON "jobs" USING btree ("category","status");--> statement-breakpoint
CREATE INDEX "jobs_created_at_index" ON "jobs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "messages_recipient_id_read_at_created_at_index" ON "messages" USING btree ("recipient_id","read_at","created_at");--> statement-breakpoint
CREATE INDEX "messages_sender_id_created_at_index" ON "messages" USING btree ("sender_id","created_at");--> statement-breakpoint
CREATE INDEX "messages_recipient_id_created_at_index" ON "messages" USING btree ("recipient_id","created_at");--> statement-breakpoint
CREATE INDEX "messages_job_id_created_at_index" ON "messages" USING btree ("job_id","created_at");--> statement-breakpoint
CREATE INDEX "messages_created_at_index" ON "messages" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "quotes_job_id_pro_id_unique" ON "quotes" USING btree ("job_id","pro_id");--> statement-breakpoint
CREATE INDEX "quotes_job_id_status_created_at_index" ON "quotes" USING btree ("job_id","status","created_at");--> statement-breakpoint
CREATE INDEX "quotes_pro_id_created_at_index" ON "quotes" USING btree ("pro_id","created_at");--> statement-breakpoint
CREATE INDEX "quotes_status_created_at_index" ON "quotes" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "users_role_created_at_index" ON "users" USING btree ("role","created_at");--> statement-breakpoint
CREATE INDEX "users_email_verified_at_index" ON "users" USING btree ("email_verified_at");--> statement-breakpoint
CREATE INDEX "users_phone_verified_at_index" ON "users" USING btree ("phone_verified_at");--> statement-breakpoint
CREATE INDEX "users_created_at_index" ON "users" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "verification_codes_user_id_channel_used_at_index" ON "verification_codes" USING btree ("user_id","channel","used_at");--> statement-breakpoint
CREATE INDEX "verification_codes_channel_target_used_at_index" ON "verification_codes" USING btree ("channel","target","used_at");--> statement-breakpoint
CREATE INDEX "verification_codes_code_hash_index" ON "verification_codes" USING btree ("code_hash");--> statement-breakpoint
CREATE INDEX "verification_codes_expires_at_index" ON "verification_codes" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "verification_codes_created_at_index" ON "verification_codes" USING btree ("created_at");
