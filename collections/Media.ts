import type { CollectionConfig } from "payload";
import { publicRead } from "./access";
import { revalidateHooks } from "./revalidate";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Archivo", plural: "Archivos" },
  admin: {
    group: "Archivos",
    useAsTitle: "alt",
    description: "Todas las fotos que has subido. Desde propiedades, servicios, galería y zonas eliges una de aquí o subes una nueva. Formatos: JPG, PNG, WebP o AVIF; máximo 8 MB. Borrar un archivo que está en uso hace que su foto desaparezca del sitio.",
    defaultColumns: ["filename", "alt", "updatedAt"],
  },
  access: publicRead,
  trash: true,
  // Sin token de Vercel Blob, los archivos se guardan en disco (carpeta /media, fuera de git).
  // Sin SVG: puede contener scripts (XSS almacenado).
  upload: { mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"], staticDir: "media" },
  hooks: {
    ...revalidateHooks,
    // Payload devuelve el error de formato en inglés y no deja traducirlo: se reemplaza aquí.
    afterError: [
      ({ result }) => {
        const msgs = JSON.stringify(result ?? {});
        if (!msgs.includes("Invalid MIME type") && !msgs.includes("Invalid PDF")) return;
        return { response: { errors: [{ message: "Formato no permitido: usa JPG, PNG, WebP o AVIF." }] }, status: 400 };
      },
    ],
  },
  fields: [
    { name: "alt", label: "Texto alternativo", type: "text", required: true, admin: { description: "Describe la foto en pocas palabras. Ayuda a personas con lector de pantalla y a Google." } },
    // Lo añade el plugin de Vercel Blob cuando hay token. Se declara siempre para que el esquema
    // (y las migraciones) sean iguales con y sin token; el plugin lo reemplaza por el suyo.
    { name: "_objectKey", type: "text", admin: { hidden: true, readOnly: true } },
  ],
};
