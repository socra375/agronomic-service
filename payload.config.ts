import { postgresAdapter } from "@payloadcms/db-postgres";
import { vercelBlobStorage } from "@payloadcms/storage-vercel-blob";
import { es } from "@payloadcms/translations/languages/es";
import path from "path";
import { buildConfig } from "payload";
import sharp from "sharp";
import { fileURLToPath } from "url";
import { Gallery } from "./collections/Gallery";
import { HeroSlides } from "./collections/HeroSlides";
import { Leads } from "./collections/Leads";
import { Media } from "./collections/Media";
import { Properties } from "./collections/Properties";
import { Services } from "./collections/Services";
import { Users } from "./collections/Users";
import { Zones } from "./collections/Zones";
import { Business } from "./globals/Business";
import { PageContent } from "./globals/PageContent";
import { Settings } from "./globals/Settings";

if (!process.env.PAYLOAD_SECRET) throw new Error("Falta PAYLOAD_SECRET");

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET,
  routes: { api: "/api/cms", admin: "/admin" },
  admin: { user: "users", avatar: "default", meta: { titleSuffix: " · Agronomic Service" } },
  i18n: { supportedLanguages: { es }, fallbackLanguage: "es" },
  graphQL: { disable: true },
  collections: [Users, Media, Zones, Properties, Services, Gallery, HeroSlides, Leads],
  globals: [Business, PageContent, Settings],
  // Siempre con migraciones (también en desarrollo): lo probado es lo que llega a producción.
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    migrationDir: path.resolve(dirname, "migrations"),
    push: false,
  }),
  sharp,
  upload: { limits: { fileSize: 8_000_000 } },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      // Sube directo del navegador a Blob: evita el límite de ~4,5 MB del cuerpo en Vercel.
      clientUploads: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
});
