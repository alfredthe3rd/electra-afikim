import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "press" ALTER COLUMN "date" DROP NOT NULL;
  ALTER TABLE "press" ALTER COLUMN "url" DROP NOT NULL;
  ALTER TABLE "press" ADD COLUMN "image_id" integer;
  ALTER TABLE "press" ADD CONSTRAINT "press_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "press_image_idx" ON "press" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "press" DROP CONSTRAINT "press_image_id_media_id_fk";
  
  DROP INDEX "press_image_idx";
  ALTER TABLE "press" ALTER COLUMN "date" SET NOT NULL;
  ALTER TABLE "press" ALTER COLUMN "url" SET NOT NULL;
  ALTER TABLE "press" DROP COLUMN "image_id";`)
}
