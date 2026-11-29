import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_press_type" AS ENUM('article', 'interview', 'tv');
  CREATE TYPE "public"."enum_press_outlets_shape" AS ENUM('wide', 'square');
  CREATE TABLE "press" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"outlet_id" integer NOT NULL,
  	"type" "enum_press_type" DEFAULT 'article' NOT NULL,
  	"date" timestamp(3) with time zone NOT NULL,
  	"url" varchar NOT NULL,
  	"featured" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "press_outlets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"logo_id" integer NOT NULL,
  	"shape" "enum_press_outlets_shape" DEFAULT 'wide' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "press_page" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"page_title" varchar DEFAULT 'מהתקשורת' NOT NULL,
  	"page_featured_cta" varchar DEFAULT 'לכתבה המלאה' NOT NULL,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"meta_noindex" boolean,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "_press_page_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_page_title" varchar DEFAULT 'מהתקשורת' NOT NULL,
  	"version_page_featured_cta" varchar DEFAULT 'לכתבה המלאה' NOT NULL,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"version_meta_noindex" boolean,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "press_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "press_outlets_id" integer;
  ALTER TABLE "press" ADD CONSTRAINT "press_outlet_id_press_outlets_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."press_outlets"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "press_outlets" ADD CONSTRAINT "press_outlets_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "press_page" ADD CONSTRAINT "press_page_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_press_page_v" ADD CONSTRAINT "_press_page_v_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "press_outlet_idx" ON "press" USING btree ("outlet_id");
  CREATE INDEX "press_updated_at_idx" ON "press" USING btree ("updated_at");
  CREATE INDEX "press_created_at_idx" ON "press" USING btree ("created_at");
  CREATE INDEX "press_outlets_logo_idx" ON "press_outlets" USING btree ("logo_id");
  CREATE INDEX "press_outlets_updated_at_idx" ON "press_outlets" USING btree ("updated_at");
  CREATE INDEX "press_outlets_created_at_idx" ON "press_outlets" USING btree ("created_at");
  CREATE INDEX "press_page_meta_meta_image_idx" ON "press_page" USING btree ("meta_image_id");
  CREATE INDEX "_press_page_v_version_meta_version_meta_image_idx" ON "_press_page_v" USING btree ("version_meta_image_id");
  CREATE INDEX "_press_page_v_created_at_idx" ON "_press_page_v" USING btree ("created_at");
  CREATE INDEX "_press_page_v_updated_at_idx" ON "_press_page_v" USING btree ("updated_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_press_fk" FOREIGN KEY ("press_id") REFERENCES "public"."press"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_press_outlets_fk" FOREIGN KEY ("press_outlets_id") REFERENCES "public"."press_outlets"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_press_id_idx" ON "payload_locked_documents_rels" USING btree ("press_id");
  CREATE INDEX "payload_locked_documents_rels_press_outlets_id_idx" ON "payload_locked_documents_rels" USING btree ("press_outlets_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "press" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "press_outlets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "press_page" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_press_page_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "press" CASCADE;
  DROP TABLE "press_outlets" CASCADE;
  DROP TABLE "press_page" CASCADE;
  DROP TABLE "_press_page_v" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_press_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_press_outlets_fk";
  
  DROP INDEX "payload_locked_documents_rels_press_id_idx";
  DROP INDEX "payload_locked_documents_rels_press_outlets_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "press_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "press_outlets_id";
  DROP TYPE "public"."enum_press_type";
  DROP TYPE "public"."enum_press_outlets_shape";`)
}
