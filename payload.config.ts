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
import { seedDemo } from "./lib/seed";
import { Business } from "./globals/Business";
import { PageContent } from "./globals/PageContent";
import { Settings } from "./globals/Settings";

if (!process.env.PAYLOAD_SECRET) throw new Error("Falta PAYLOAD_SECRET");
if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL");

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Orígenes que pueden usar la sesión del panel (CSRF) y llamar a la API (CORS). Las variables
// de Vercel no traen el esquema. localhost solo fuera de Vercel (desarrollo, pruebas y `next start` local).
const allowedOrigins = [
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, ""),
  ...[process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL].map((h) => h && `https://${h}`),
  ...(process.env.VERCEL ? [] : ["http://localhost:3000", "http://localhost:3200"]),
].filter((o): o is string => Boolean(o));

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET,
  csrf: allowedOrigins,
  cors: allowedOrigins,
  routes: { api: "/api/cms", admin: "/admin" },
  admin: {
    user: "users",
    avatar: "default",
    meta: { titleSuffix: " · Agronomic Service" },
    // Tema claro fijo: la paleta está en app/(payload)/custom.scss.
    theme: "light",
    components: {
      Nav: "/components/admin/AdminNav#AdminNav",
      graphics: { Logo: "/components/admin/Brand#Logo", Icon: "/components/admin/Brand#Icon" },
      views: { editor: { Component: "/components/admin/EditorView#EditorView", path: "/editor", exact: true } },
      beforeDashboard: ["/components/admin/DemoData#DemoData", "/components/admin/Dashboard#Dashboard"],
    },
  },
  i18n: {
    supportedLanguages: { es },
    fallbackLanguage: "es",
    // La traducción de serie mezcla «basura» y «papelera»: se unifica en «papelera».
    translations: {
      es: {
        general: {
          trash: "Papelera",
          emptyTrashLabel: "Vaciar la papelera de {{label}}",
          aboutToPermanentlyDeleteTrash: "Vas a eliminar para siempre <0>{{count}}</0> <1>{{label}}</1> de la papelera. Esto no se puede deshacer. ¿Continuar?",
        },
      },
    },
  },
  graphQL: { disable: true },
  // El orden define el del menú: contenido, solicitudes, archivos y ajustes.
  collections: [Zones, Properties, Services, Gallery, HeroSlides, Leads, Media, Users],
  globals: [Business, PageContent, Settings],
  endpoints: [
    {
      path: "/seed-demo",
      method: "post",
      handler: async (req) => {
        if (!req.user) return Response.json({ error: "Inicia sesión para continuar." }, { status: 401 });
        return Response.json(await seedDemo(req.payload));
      },
    },
  ],
  // Siempre con migraciones (también en desarrollo): lo probado es lo que llega a producción.
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL },
    migrationDir: path.resolve(dirname, "migrations"),
    push: false,
  }),
  sharp,
  // responseOnLimit: el mensaje que ve quien sube una foto demasiado pesada.
  upload: { limits: { fileSize: 8_000_000 }, responseOnLimit: "La imagen supera 8 MB. Reduce su tamaño e inténtalo de nuevo." },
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
