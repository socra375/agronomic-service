import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum__gallery_v_version_category" AS ENUM('jardines', 'propiedades');
  CREATE TYPE "public"."enum__gallery_v_version_shape" AS ENUM('square', 'tall', 'wide');
  CREATE TYPE "public"."enum__business_v_version_social_icon" AS ENUM('instagram', 'facebook');
  CREATE TABLE "_zones_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_name" varchar NOT NULL,
  	"version_province" varchar,
  	"version_tagline" varchar,
  	"version_image_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_gallery_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_image_id" integer NOT NULL,
  	"version_category" "enum__gallery_v_version_category",
  	"version_shape" "enum__gallery_v_version_shape" DEFAULT 'square',
  	"version_featured" boolean DEFAULT false,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_hero_slides_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar NOT NULL,
  	"version_image_id" integer NOT NULL,
  	"version_label" varchar NOT NULL,
  	"version_detail" varchar,
  	"version_href" varchar NOT NULL,
  	"version_property_id" integer,
  	"version_order" numeric DEFAULT 0,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_business_v_version_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"url" varchar NOT NULL,
  	"icon" "enum__business_v_version_social_icon" NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_business_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_name" varchar DEFAULT 'Agronomic Service, S.A.',
  	"version_short_name" varchar DEFAULT 'Agronomic Service',
  	"version_tagline" varchar DEFAULT 'Diseño de jardines y bienes raíces',
  	"version_description" varchar DEFAULT 'Empresa dominicana de diseño de jardines y bienes raíces. Encuentra villas, casas y solares en República Dominicana y transforma tus exteriores con un jardín a medida.',
  	"version_phone" varchar DEFAULT '+1 (809) 000-0000',
  	"version_email" varchar DEFAULT 'info@agronomicservice.com.do',
  	"version_address" varchar DEFAULT 'Santo Domingo, República Dominicana',
  	"version_hours" varchar DEFAULT 'Lunes a sábado · 8:00 a. m. – 6:00 p. m.',
  	"version_lat" numeric DEFAULT 18.4861,
  	"version_lng" numeric DEFAULT -69.9312,
  	"version_whatsapp" varchar DEFAULT '',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_page_content_v_version_about_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_page_content_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_title" varchar DEFAULT 'Jardinería y bienes raíces en República Dominicana',
  	"version_hero_subtitle" varchar DEFAULT 'Diseñamos, sembramos y cuidamos jardines, y vendemos y alquilamos casas, villas y solares en Punta Cana, Santo Domingo, Santiago y otras zonas.',
  	"version_services_eyebrow" varchar DEFAULT 'Nuestros servicios',
  	"version_services_title" varchar DEFAULT 'Jardinería y diseños ornamentales',
  	"version_services_intro" varchar DEFAULT 'Creamos, diseñamos y cuidamos espacios verdes que suben el valor de tu propiedad y se adaptan al clima del Caribe.',
  	"version_consult_eyebrow" varchar DEFAULT 'Asesoría por WhatsApp',
  	"version_consult_title" varchar DEFAULT 'Mantenimiento, supervisión y asesoría técnica',
  	"version_consult_intro" varchar DEFAULT 'Escríbenos por WhatsApp sobre el cuidado de tu jardín, la supervisión de un proyecto o una duda agronómica. Te responde nuestro equipo técnico.',
  	"version_catalog_eyebrow" varchar DEFAULT 'Catálogo',
  	"version_catalog_title" varchar DEFAULT 'Casas, villas y solares en venta y alquiler',
  	"version_catalog_intro" varchar DEFAULT 'Villas, casas, apartamentos y solares en las mejores zonas de República Dominicana. Filtra por precio, ubicación y características.',
  	"version_zones_eyebrow" varchar DEFAULT 'Explora por zona',
  	"version_zones_title" varchar DEFAULT 'Propiedades por zona',
  	"version_zones_intro" varchar DEFAULT 'Elige una zona y te mostramos las propiedades disponibles allí.',
  	"version_gallery_eyebrow" varchar DEFAULT 'Galería',
  	"version_gallery_title" varchar DEFAULT 'Fotos de jardines y propiedades',
  	"version_gallery_intro" varchar DEFAULT 'Jardines que hemos creado y diseñado, y propiedades de nuestro catálogo.',
  	"version_about_eyebrow" varchar DEFAULT 'Quiénes somos',
  	"version_about_title" varchar DEFAULT 'Empresa dominicana de jardinería y bienes raíces',
  	"version_about_intro" varchar DEFAULT 'Diseñamos, sembramos y cuidamos jardines, y vendemos y alquilamos propiedades. Un mismo equipo te acompaña desde la búsqueda de la casa hasta el jardín terminado.',
  	"version_about_image_id" integer,
  	"version_cta_eyebrow" varchar DEFAULT 'Empecemos',
  	"version_cta_title" varchar DEFAULT 'Visitas de diseño para jardines y terrazas',
  	"version_cta_image_id" integer,
  	"version_request_eyebrow" varchar DEFAULT 'Contacto',
  	"version_request_title" varchar DEFAULT 'Solicitud de servicio',
  	"version_request_intro" varchar DEFAULT 'Déjanos tus datos y te contactamos para coordinar una visita, enviarte una propuesta o mostrarte propiedades.',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "_settings_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_logo_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "media" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "zones" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "properties" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "_properties_v" ADD COLUMN "version_deleted_at" timestamp(3) with time zone;
  ALTER TABLE "_properties_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "services" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "_services_v" ADD COLUMN "version_deleted_at" timestamp(3) with time zone;
  ALTER TABLE "_services_v" ADD COLUMN "autosave" boolean;
  ALTER TABLE "gallery" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "hero_slides" ADD COLUMN "deleted_at" timestamp(3) with time zone;
  ALTER TABLE "_zones_v" ADD CONSTRAINT "_zones_v_parent_id_zones_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."zones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_zones_v" ADD CONSTRAINT "_zones_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_gallery_v" ADD CONSTRAINT "_gallery_v_parent_id_gallery_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."gallery"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_gallery_v" ADD CONSTRAINT "_gallery_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_hero_slides_v" ADD CONSTRAINT "_hero_slides_v_parent_id_hero_slides_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."hero_slides"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_hero_slides_v" ADD CONSTRAINT "_hero_slides_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_hero_slides_v" ADD CONSTRAINT "_hero_slides_v_version_property_id_properties_id_fk" FOREIGN KEY ("version_property_id") REFERENCES "public"."properties"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_business_v_version_social" ADD CONSTRAINT "_business_v_version_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_business_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_content_v_version_about_values" ADD CONSTRAINT "_page_content_v_version_about_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_page_content_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_content_v" ADD CONSTRAINT "_page_content_v_version_about_image_id_media_id_fk" FOREIGN KEY ("version_about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_page_content_v" ADD CONSTRAINT "_page_content_v_version_cta_image_id_media_id_fk" FOREIGN KEY ("version_cta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_settings_v" ADD CONSTRAINT "_settings_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_zones_v_parent_idx" ON "_zones_v" USING btree ("parent_id");
  CREATE INDEX "_zones_v_version_version_name_idx" ON "_zones_v" USING btree ("version_name");
  CREATE INDEX "_zones_v_version_version_image_idx" ON "_zones_v" USING btree ("version_image_id");
  CREATE INDEX "_zones_v_version_version_updated_at_idx" ON "_zones_v" USING btree ("version_updated_at");
  CREATE INDEX "_zones_v_version_version_created_at_idx" ON "_zones_v" USING btree ("version_created_at");
  CREATE INDEX "_zones_v_version_version_deleted_at_idx" ON "_zones_v" USING btree ("version_deleted_at");
  CREATE INDEX "_zones_v_created_at_idx" ON "_zones_v" USING btree ("created_at");
  CREATE INDEX "_zones_v_updated_at_idx" ON "_zones_v" USING btree ("updated_at");
  CREATE INDEX "_gallery_v_parent_idx" ON "_gallery_v" USING btree ("parent_id");
  CREATE INDEX "_gallery_v_version_version_image_idx" ON "_gallery_v" USING btree ("version_image_id");
  CREATE INDEX "_gallery_v_version_version_updated_at_idx" ON "_gallery_v" USING btree ("version_updated_at");
  CREATE INDEX "_gallery_v_version_version_created_at_idx" ON "_gallery_v" USING btree ("version_created_at");
  CREATE INDEX "_gallery_v_version_version_deleted_at_idx" ON "_gallery_v" USING btree ("version_deleted_at");
  CREATE INDEX "_gallery_v_created_at_idx" ON "_gallery_v" USING btree ("created_at");
  CREATE INDEX "_gallery_v_updated_at_idx" ON "_gallery_v" USING btree ("updated_at");
  CREATE INDEX "_hero_slides_v_parent_idx" ON "_hero_slides_v" USING btree ("parent_id");
  CREATE INDEX "_hero_slides_v_version_version_image_idx" ON "_hero_slides_v" USING btree ("version_image_id");
  CREATE INDEX "_hero_slides_v_version_version_property_idx" ON "_hero_slides_v" USING btree ("version_property_id");
  CREATE INDEX "_hero_slides_v_version_version_updated_at_idx" ON "_hero_slides_v" USING btree ("version_updated_at");
  CREATE INDEX "_hero_slides_v_version_version_created_at_idx" ON "_hero_slides_v" USING btree ("version_created_at");
  CREATE INDEX "_hero_slides_v_version_version_deleted_at_idx" ON "_hero_slides_v" USING btree ("version_deleted_at");
  CREATE INDEX "_hero_slides_v_created_at_idx" ON "_hero_slides_v" USING btree ("created_at");
  CREATE INDEX "_hero_slides_v_updated_at_idx" ON "_hero_slides_v" USING btree ("updated_at");
  CREATE INDEX "_business_v_version_social_order_idx" ON "_business_v_version_social" USING btree ("_order");
  CREATE INDEX "_business_v_version_social_parent_id_idx" ON "_business_v_version_social" USING btree ("_parent_id");
  CREATE INDEX "_business_v_created_at_idx" ON "_business_v" USING btree ("created_at");
  CREATE INDEX "_business_v_updated_at_idx" ON "_business_v" USING btree ("updated_at");
  CREATE INDEX "_page_content_v_version_about_values_order_idx" ON "_page_content_v_version_about_values" USING btree ("_order");
  CREATE INDEX "_page_content_v_version_about_values_parent_id_idx" ON "_page_content_v_version_about_values" USING btree ("_parent_id");
  CREATE INDEX "_page_content_v_version_about_version_about_image_idx" ON "_page_content_v" USING btree ("version_about_image_id");
  CREATE INDEX "_page_content_v_version_cta_version_cta_image_idx" ON "_page_content_v" USING btree ("version_cta_image_id");
  CREATE INDEX "_page_content_v_created_at_idx" ON "_page_content_v" USING btree ("created_at");
  CREATE INDEX "_page_content_v_updated_at_idx" ON "_page_content_v" USING btree ("updated_at");
  CREATE INDEX "_settings_v_version_version_logo_idx" ON "_settings_v" USING btree ("version_logo_id");
  CREATE INDEX "_settings_v_created_at_idx" ON "_settings_v" USING btree ("created_at");
  CREATE INDEX "_settings_v_updated_at_idx" ON "_settings_v" USING btree ("updated_at");
  CREATE INDEX "media_deleted_at_idx" ON "media" USING btree ("deleted_at");
  CREATE INDEX "zones_deleted_at_idx" ON "zones" USING btree ("deleted_at");
  CREATE INDEX "properties_deleted_at_idx" ON "properties" USING btree ("deleted_at");
  CREATE INDEX "_properties_v_version_version_deleted_at_idx" ON "_properties_v" USING btree ("version_deleted_at");
  CREATE INDEX "_properties_v_autosave_idx" ON "_properties_v" USING btree ("autosave");
  CREATE INDEX "services_deleted_at_idx" ON "services" USING btree ("deleted_at");
  CREATE INDEX "_services_v_version_version_deleted_at_idx" ON "_services_v" USING btree ("version_deleted_at");
  CREATE INDEX "_services_v_autosave_idx" ON "_services_v" USING btree ("autosave");
  CREATE INDEX "gallery_deleted_at_idx" ON "gallery" USING btree ("deleted_at");
  CREATE INDEX "hero_slides_deleted_at_idx" ON "hero_slides" USING btree ("deleted_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_zones_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_gallery_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_hero_slides_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_business_v_version_social" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_business_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_page_content_v_version_about_values" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_page_content_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_settings_v" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_zones_v" CASCADE;
  DROP TABLE "_gallery_v" CASCADE;
  DROP TABLE "_hero_slides_v" CASCADE;
  DROP TABLE "_business_v_version_social" CASCADE;
  DROP TABLE "_business_v" CASCADE;
  DROP TABLE "_page_content_v_version_about_values" CASCADE;
  DROP TABLE "_page_content_v" CASCADE;
  DROP TABLE "_settings_v" CASCADE;
  DROP INDEX "zones_deleted_at_idx";
  DROP INDEX "properties_deleted_at_idx";
  DROP INDEX "_properties_v_version_version_deleted_at_idx";
  DROP INDEX "_properties_v_autosave_idx";
  DROP INDEX "services_deleted_at_idx";
  DROP INDEX "_services_v_version_version_deleted_at_idx";
  DROP INDEX "_services_v_autosave_idx";
  DROP INDEX "gallery_deleted_at_idx";
  DROP INDEX "hero_slides_deleted_at_idx";
  DROP INDEX "media_deleted_at_idx";
  ALTER TABLE "zones" DROP COLUMN "deleted_at";
  ALTER TABLE "properties" DROP COLUMN "deleted_at";
  ALTER TABLE "_properties_v" DROP COLUMN "version_deleted_at";
  ALTER TABLE "_properties_v" DROP COLUMN "autosave";
  ALTER TABLE "services" DROP COLUMN "deleted_at";
  ALTER TABLE "_services_v" DROP COLUMN "version_deleted_at";
  ALTER TABLE "_services_v" DROP COLUMN "autosave";
  ALTER TABLE "gallery" DROP COLUMN "deleted_at";
  ALTER TABLE "hero_slides" DROP COLUMN "deleted_at";
  ALTER TABLE "media" DROP COLUMN "deleted_at";
  DROP TYPE "public"."enum__gallery_v_version_category";
  DROP TYPE "public"."enum__gallery_v_version_shape";
  DROP TYPE "public"."enum__business_v_version_social_icon";`)
}
