import type { CollectionConfig } from "payload";
import { publicRead } from "./access";
import { revalidateHooks } from "./revalidate";

export const Zones: CollectionConfig = {
  slug: "zones",
  labels: { singular: "Zona", plural: "Zonas" },
  admin: {
    group: "Contenido del sitio",
    useAsTitle: "name",
    description: "Las zonas donde tienes propiedades (por ejemplo, una ciudad o un sector). Cada propiedad se asigna a una zona y el sitio las usa para filtrar el catálogo. No tiene borrador: al guardar, el cambio se ve en el sitio.",
    components: { beforeListTable: ["/components/admin/ListCards#ListCards"], Description: "/components/admin/NoDraftNotice#NoDraftDescription", edit: { SaveButton: "/components/admin/ConfirmSave#ConfirmSave" } },
    defaultColumns: ["name", "province", "order", "updatedAt"],
  },
  defaultSort: "order",
  versions: { maxPerDoc: 25 },
  trash: true,
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    { name: "name", label: "Nombre", type: "text", required: true, unique: true },
    { name: "province", label: "Provincia", type: "text" },
    { name: "tagline", label: "Frase corta", type: "text", admin: { description: "Una línea que describe la zona." } },
    { name: "image", label: "Imagen", type: "upload", relationTo: "media" },
    { name: "order", label: "Orden", type: "number", defaultValue: 0, admin: { description: "Número más bajo = aparece primero." } },
  ],
};
