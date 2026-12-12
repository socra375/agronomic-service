import type { CollectionConfig } from "payload";
import { options, publicRead } from "./access";
import { revalidateHooks } from "./revalidate";

export const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: { singular: "Foto de galería", plural: "Galería" },
  admin: { useAsTitle: "category", defaultColumns: ["image", "category", "shape", "order"] },
  defaultSort: "order",
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    { name: "image", label: "Imagen", type: "upload", relationTo: "media", required: true },
    { name: "category", label: "Categoría", type: "select", options: options({ jardines: "Jardines", propiedades: "Propiedades" }) },
    {
      name: "shape",
      label: "Forma en la cuadrícula",
      type: "select",
      defaultValue: "square",
      options: options({ square: "Cuadrada", tall: "Vertical", wide: "Horizontal" }),
    },
    { name: "order", label: "Orden", type: "number", defaultValue: 0 },
  ],
};
