import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_properties_availability" AS ENUM('disponible', 'reservada', 'vendida', 'alquilada');
  CREATE TYPE "public"."enum__properties_v_version_availability" AS ENUM('disponible', 'reservada', 'vendida', 'alquilada');
  ALTER TYPE "public"."enum_leads_status" ADD VALUE 'descartada';
  ALTER TABLE "properties" ADD COLUMN "availability" "enum_properties_availability" DEFAULT 'disponible';
  ALTER TABLE "_properties_v" ADD COLUMN "version_availability" "enum__properties_v_version_availability" DEFAULT 'disponible';
  ALTER TABLE "services" ADD COLUMN "price_from" numeric;
  ALTER TABLE "services" ADD COLUMN "price_note" varchar;
  ALTER TABLE "_services_v" ADD COLUMN "version_price_from" numeric;
  ALTER TABLE "_services_v" ADD COLUMN "version_price_note" varchar;
  ALTER TABLE "gallery" ADD COLUMN "featured" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "leads" SET "status" = 'atendida' WHERE "status" = 'descartada';
  ALTER TABLE "leads" ALTER COLUMN "status" SET DATA TYPE text;
  ALTER TABLE "leads" ALTER COLUMN "status" SET DEFAULT 'nueva'::text;
  DROP TYPE "public"."enum_leads_status";
  CREATE TYPE "public"."enum_leads_status" AS ENUM('nueva', 'atendida');
  ALTER TABLE "leads" ALTER COLUMN "status" SET DEFAULT 'nueva'::"public"."enum_leads_status";
  ALTER TABLE "leads" ALTER COLUMN "status" SET DATA TYPE "public"."enum_leads_status" USING "status"::"public"."enum_leads_status";
  ALTER TABLE "properties" DROP COLUMN "availability";
  ALTER TABLE "_properties_v" DROP COLUMN "version_availability";
  ALTER TABLE "services" DROP COLUMN "price_from";
  ALTER TABLE "services" DROP COLUMN "price_note";
  ALTER TABLE "_services_v" DROP COLUMN "version_price_from";
  ALTER TABLE "_services_v" DROP COLUMN "version_price_note";
  ALTER TABLE "gallery" DROP COLUMN "featured";
  DROP TYPE "public"."enum_properties_availability";
  DROP TYPE "public"."enum__properties_v_version_availability";`)
}
