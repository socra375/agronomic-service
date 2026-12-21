import type { CollectionConfig } from "payload";
import { publicRead } from "./access";
import { pathOrHttpsUrl } from "./validate-url";
import { revalidateHooks } from "./revalidate";

export const HeroSlides: CollectionConfig = {
  slug: "hero-slides",
  labels: { singular: "Diapositiva del inicio", plural: "Diapositivas del inicio" },
  admin: {
    group: "Contenido del sitio",
    useAsTitle: "title",
    description: "Las fotos grandes que van pasando arriba, en la portada del sitio. No tiene borrador: al guardar, el cambio se ve en el sitio.",
    components: { beforeListTable: ["/components/admin/ListCards#ListCards"], Description: "/components/admin/NoDraftNotice#NoDraftDescription", edit: { SaveButton: "/components/admin/ConfirmSave#ConfirmSave" } },
    defaultColumns: ["title", "label", "order", "updatedAt"],
  },
  defaultSort: "order",
  versions: { maxPerDoc: 25 },
  trash: true,
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true, admin: { description: "Frase grande: qué es y dónde." } },
    { name: "image", label: "Imagen", type: "upload", relationTo: "media", required: true },
    { name: "label", label: "Categoría corta", type: "text", required: true, admin: { description: "Ejemplo: «Jardinería» o «Propiedad en venta»." } },
    { name: "detail", label: "Dato concreto", type: "text", admin: { description: "Ejemplo: el nombre y el precio. Si eliges una propiedad, se completa solo." } },
    { name: "href", label: "Enlace", type: "text", required: true, validate: pathOrHttpsUrl, admin: { description: "Empieza por / para una página del sitio (ejemplo: /propiedades) o por https:// para otra web." } },
    { name: "property", label: "Propiedad", type: "relationship", relationTo: "properties", admin: { description: "Opcional. Si la eliges, la diapositiva lleva a esa propiedad." } },
    { name: "order", label: "Orden", type: "number", defaultValue: 0, admin: { description: "Número más bajo = aparece primero." } },
  ],
};
