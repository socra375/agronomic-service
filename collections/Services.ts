import type { CollectionConfig } from "payload";
import type { ServiceIcon } from "@/lib/types";
import { draftRead, options } from "./access";
import { revalidateHooks } from "./revalidate";

const icons = {
  trees: "Árboles",
  flower: "Flor",
  sprout: "Brote",
  clipboard: "Portapapeles",
  lightbulb: "Bombilla",
} satisfies Record<ServiceIcon, string>;

export const Services: CollectionConfig = {
  slug: "services",
  labels: { singular: "Servicio", plural: "Servicios" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "mode", "order", "_status"] },
  defaultSort: "order",
  versions: { drafts: true },
  access: draftRead,
  hooks: revalidateHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "description", label: "Descripción", type: "textarea" },
    { name: "icon", label: "Icono", type: "select", options: options(icons) },
    {
      name: "mode",
      label: "Modalidad",
      type: "select",
      options: [
        { value: "portafolio", label: "Portafolio (con fotos)" },
        { value: "consulta", label: "Consulta (por WhatsApp)" },
      ],
    },
    { name: "includes", label: "Incluye", type: "array", fields: [{ name: "text", label: "Texto", type: "text", required: true }] },
    { name: "image", label: "Imagen de portada", type: "upload", relationTo: "media" },
    { name: "order", label: "Orden", type: "number", defaultValue: 0 },
  ],
};
