import type { CollectionConfig } from "payload";
import { publicRead } from "./access";

export const HeroSlides: CollectionConfig = {
  slug: "hero-slides",
  labels: { singular: "Diapositiva del inicio", plural: "Diapositivas del inicio" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "label", "order"] },
  defaultSort: "order",
  access: publicRead,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "image", label: "Imagen", type: "upload", relationTo: "media", required: true },
    { name: "label", label: "Categoría corta", type: "text", required: true },
    { name: "detail", label: "Dato concreto", type: "text" },
    { name: "href", label: "Enlace", type: "text", required: true },
    { name: "property", label: "Propiedad", type: "relationship", relationTo: "properties" },
    { name: "order", label: "Orden", type: "number", defaultValue: 0 },
  ],
};
