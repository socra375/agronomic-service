import type { CollectionConfig } from "payload";
import { publicRead } from "./access";

export const Zones: CollectionConfig = {
  slug: "zones",
  labels: { singular: "Zona", plural: "Zonas" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "province", "order"] },
  defaultSort: "order",
  access: publicRead,
  fields: [
    { name: "name", label: "Nombre", type: "text", required: true, unique: true },
    { name: "province", label: "Provincia", type: "text" },
    { name: "tagline", label: "Frase corta", type: "text" },
    { name: "image", label: "Imagen", type: "upload", relationTo: "media" },
    { name: "order", label: "Orden", type: "number", defaultValue: 0 },
  ],
};
