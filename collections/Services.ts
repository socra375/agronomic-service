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
  admin: {
    group: "Contenido del sitio",
    useAsTitle: "title",
    description: "Los servicios que ofreces, tal como se ven en la sección «Servicios» del sitio. Un servicio en «Borrador» no se ve hasta que pulses «Publicar cambios»; si lo despublicas, desaparece del sitio.",
    components: { beforeListTable: ["/components/admin/ListCards#ListCards"], },
    defaultColumns: ["title", "mode", "order", "_status", "updatedAt"],
    preview: () => `/api/preview?path=${encodeURIComponent("/#servicios")}`,
  },
  defaultSort: "order",
  trash: true,
  versions: { maxPerDoc: 25, drafts: { autosave: { interval: 2000 } } },
  access: draftRead,
  hooks: revalidateHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    { name: "description", label: "Descripción", type: "textarea" },
    { name: "icon", label: "Icono", type: "select", options: options(icons), admin: { description: "Dibujo que acompaña al servicio en el sitio." } },
    {
      name: "mode",
      label: "Modalidad",
      type: "select",
      admin: { description: "Portafolio: se muestra con foto y botón de solicitud. Consulta: se atiende por WhatsApp." },
      options: [
        { value: "portafolio", label: "Portafolio (con fotos)" },
        { value: "consulta", label: "Consulta (por WhatsApp)" },
      ],
    },
    { name: "includes", label: "Incluye", type: "array", admin: { description: "Lista corta de lo que incluye el servicio." }, fields: [{ name: "text", label: "Texto", type: "text", required: true }] },
    { name: "image", label: "Imagen de portada", type: "upload", relationTo: "media", admin: { description: "Solo se usa en los servicios de modalidad Portafolio." } },
    { name: "priceFrom", label: "Precio desde", type: "number", min: 0, admin: { description: "En pesos dominicanos. Déjalo vacío si no quieres mostrar precio." } },
    { name: "priceNote", label: "Nota del precio", type: "text", admin: { description: "Texto corto, por ejemplo «por visita» o «por m²»." } },
    { name: "order", label: "Orden", type: "number", defaultValue: 0, admin: { description: "Número más bajo = aparece primero." } },
  ],
};
