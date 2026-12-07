import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "contact" ADD COLUMN "jobs_title" varchar DEFAULT 'דרושים נהגים/ות ומבקרים/ות';
  ALTER TABLE "contact" ADD COLUMN "jobs_cta_label" varchar DEFAULT 'להגשת מועמדות';
  ALTER TABLE "contact" ADD COLUMN "jobs_url" varchar;
  ALTER TABLE "_contact_v" ADD COLUMN "version_jobs_title" varchar DEFAULT 'דרושים נהגים/ות ומבקרים/ות';
  ALTER TABLE "_contact_v" ADD COLUMN "version_jobs_cta_label" varchar DEFAULT 'להגשת מועמדות';
  ALTER TABLE "_contact_v" ADD COLUMN "version_jobs_url" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "contact" DROP COLUMN "jobs_title";
  ALTER TABLE "contact" DROP COLUMN "jobs_cta_label";
  ALTER TABLE "contact" DROP COLUMN "jobs_url";
  ALTER TABLE "_contact_v" DROP COLUMN "version_jobs_title";
  ALTER TABLE "_contact_v" DROP COLUMN "version_jobs_cta_label";
  ALTER TABLE "_contact_v" DROP COLUMN "version_jobs_url";`)
}
