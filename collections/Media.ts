import type { CollectionConfig } from "payload";
import { publicRead } from "./access";
import { revalidateHooks } from "./revalidate";

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Imagen", plural: "Imágenes" },
  admin: {
    group: "Archivos",
    useAsTitle: "alt",
    description: "Todas las fotos subidas. Se pueden elegir desde propiedades, servicios y galería.",
    defaultColumns: ["filename", "alt", "updatedAt"],
  },
  access: publicRead,
  // Sin token de Vercel Blob, los archivos se guardan en disco (carpeta /media, fuera de git).
  // Sin SVG: puede contener scripts (XSS almacenado).
  upload: { mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"], staticDir: "media" },
  hooks: revalidateHooks,
  fields: [{ name: "alt", label: "Texto alternativo", type: "text", required: true, admin: { description: "Describe la foto en pocas palabras. Ayuda a personas con lector de pantalla y a Google." } }],
};
