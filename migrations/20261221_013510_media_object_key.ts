import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "business" ALTER COLUMN "whatsapp" SET DEFAULT '18296485755';
  ALTER TABLE "_business_v" ALTER COLUMN "version_whatsapp" SET DEFAULT '18296485755';
  ALTER TABLE "media" ADD COLUMN "_objectkey" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "business" ALTER COLUMN "whatsapp" SET DEFAULT '';
  ALTER TABLE "_business_v" ALTER COLUMN "version_whatsapp" SET DEFAULT '';
  ALTER TABLE "media" DROP COLUMN "_objectkey";`)
}
