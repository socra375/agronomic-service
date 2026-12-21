import type { CollectionConfig } from "payload";
import { featureLabels, operationLabels, propertyTypeLabels } from "@/lib/filters";
import { normalize } from "@/lib/normalize";
import { draftRead, options } from "./access";
import { revalidateHooks } from "./revalidate";

const num = (name: string, label: string, extra: object = {}) => ({ name, label, type: "number" as const, min: 0, ...extra });

export const Properties: CollectionConfig = {
  slug: "properties",
  labels: { singular: "Propiedad", plural: "Propiedades" },
  admin: {
    group: "Contenido del sitio",
    useAsTitle: "title",
    description: "Las casas, solares y fincas del catálogo del sitio. Una propiedad en «Borrador» no se ve en el sitio hasta que pulses «Publicar cambios»; al publicar, aparece de inmediato.",
    components: { beforeListTable: ["/components/admin/ListCards#ListCards"], },
    defaultColumns: ["title", "price", "operation", "zone", "availability", "_status", "updatedAt"],
    // Abre el sitio en modo borrador: se ve la ficha con los cambios aunque no estén publicados.
    preview: (doc) => (doc?.slug ? `/api/preview?path=${encodeURIComponent(`/propiedades/${doc.slug}`)}` : null),
  },
  trash: true,
  versions: { maxPerDoc: 25, drafts: { autosave: { interval: 2000 } } },
  access: draftRead,
  hooks: revalidateHooks,
  fields: [
    { name: "title", label: "Título", type: "text", required: true },
    {
      name: "slug",
      label: "Dirección web (slug)",
      type: "text",
      required: true,
      unique: true,
      index: true,
      admin: { description: "Si lo dejas vacío se genera desde el título." },
      hooks: {
        beforeValidate: [
          ({ value, siblingData }) =>
            value || normalize(String(siblingData?.title ?? "")).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
        ],
      },
    },
    { name: "summary", label: "Resumen", type: "textarea" },
    {
      name: "description",
      label: "Descripción",
      type: "textarea",
      admin: { description: "Separa los párrafos con una línea en blanco." },
    },
    num("price", "Precio", { required: true, admin: { description: "En pesos dominicanos. Si es alquiler, el precio por mes." } }),
    { name: "operation", label: "Operación", type: "select", options: options(operationLabels), admin: { description: "¿Se vende o se alquila?" } },
    { name: "type", label: "Tipo", type: "select", options: options(propertyTypeLabels) },
    { name: "zone", label: "Zona", type: "relationship", relationTo: "zones", required: true, admin: { description: "Si la zona no existe, créala primero en «Zonas»." } },
    { name: "address", label: "Dirección", type: "text", admin: { description: "Calle o sector. Se muestra en la ficha de la propiedad." } },
    num("bedrooms", "Habitaciones"),
    num("bathrooms", "Baños"),
    num("areaM2", "Construcción (m²)", { admin: { description: "En solares, la superficie del solar." } }),
    num("lotM2", "Terreno (m²)"),
    num("parking", "Parqueos"),
    { name: "features", label: "Características", type: "select", hasMany: true, options: options(featureLabels) },
    { name: "images", label: "Imágenes", type: "upload", relationTo: "media", hasMany: true, minRows: 1, admin: { description: "La primera es la portada. Mínimo una foto." } },
    {
      name: "availability",
      label: "Disponibilidad",
      type: "select",
      defaultValue: "disponible",
      options: [
        { value: "disponible", label: "Disponible" },
        { value: "reservada", label: "Reservada" },
        { value: "vendida", label: "Vendida" },
        { value: "alquilada", label: "Alquilada" },
      ],
      admin: {
        position: "sidebar",
        description: "«Vendida» y «Alquilada» ocultan la propiedad del catálogo y la portada. «Reservada» la deja visible con una etiqueta.",
      },
    },
    { name: "featured", label: "Destacada", type: "checkbox", defaultValue: false, admin: { description: "Muestra una etiqueta «Destacada» en la tarjeta." } },
    { name: "lat", label: "Latitud", type: "number", admin: { description: "Para el mapa. Opcional." } },
    { name: "lng", label: "Longitud", type: "number", admin: { description: "Para el mapa. Opcional." } },
  ],
};
