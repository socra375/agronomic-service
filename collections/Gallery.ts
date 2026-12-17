import type { CollectionConfig } from "payload";
import { options, publicRead } from "./access";
import { revalidateHooks } from "./revalidate";

export const Gallery: CollectionConfig = {
  slug: "gallery",
  labels: { singular: "Foto de galería", plural: "Galería" },
  admin: {
    group: "Contenido del sitio",
    useAsTitle: "category",
    description: "Fotos de trabajos realizados. Las destacadas son las que se ven en la portada.",
    defaultColumns: ["image", "category", "featured", "shape", "order"],
  },
  defaultSort: "order",
  versions: { maxPerDoc: 25 },
  trash: true,
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    { name: "image", label: "Imagen", type: "upload", relationTo: "media", required: true, admin: { description: "Sube la foto aquí o elige una ya subida." } },
    { name: "category", label: "Categoría", type: "select", admin: { description: "Define en qué pestaña de la galería aparece." }, options: options({ jardines: "Jardines", propiedades: "Propiedades" }) },
    {
      name: "shape",
      label: "Forma en la cuadrícula",
      type: "select",
      defaultValue: "square",
      admin: { description: "Tamaño de la foto en la cuadrícula del sitio." },
      options: options({ square: "Cuadrada", tall: "Vertical", wide: "Horizontal" }),
    },
    {
      name: "featured",
      label: "Destacar en la portada",
      type: "checkbox",
      defaultValue: false,
      admin: { description: "Si marcas alguna, la portada muestra solo las destacadas. Si no marcas ninguna, muestra todas." },
    },
    { name: "order", label: "Orden", type: "number", defaultValue: 0, admin: { description: "Número más bajo = aparece primero." } },
  ],
};
