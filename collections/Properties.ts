import type { CollectionConfig } from "payload";
import { featureLabels, operationLabels, propertyTypeLabels } from "@/lib/filters";
import { normalize } from "@/lib/normalize";
import { draftRead, options } from "./access";
import { revalidateHooks } from "./revalidate";

const num = (name: string, label: string, extra: object = {}) => ({ name, label, type: "number" as const, min: 0, ...extra });

export const Properties: CollectionConfig = {
  slug: "properties",
  labels: { singular: "Propiedad", plural: "Propiedades" },
  admin: { useAsTitle: "title", defaultColumns: ["title", "operation", "type", "price", "_status"] },
  versions: { drafts: true },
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
    num("price", "Precio", { required: true, admin: { description: "Pesos dominicanos (RD$). En alquiler, precio por mes." } }),
    { name: "operation", label: "Operación", type: "select", options: options(operationLabels) },
    { name: "type", label: "Tipo", type: "select", options: options(propertyTypeLabels) },
    { name: "zone", label: "Zona", type: "relationship", relationTo: "zones", required: true },
    { name: "address", label: "Dirección", type: "text" },
    num("bedrooms", "Habitaciones"),
    num("bathrooms", "Baños"),
    num("areaM2", "Construcción (m²)"),
    num("lotM2", "Terreno (m²)"),
    num("parking", "Parqueos"),
    { name: "features", label: "Características", type: "select", hasMany: true, options: options(featureLabels) },
    { name: "images", label: "Imágenes", type: "upload", relationTo: "media", hasMany: true, minRows: 1 },
    { name: "featured", label: "Destacada", type: "checkbox", defaultValue: false },
    { name: "lat", label: "Latitud", type: "number" },
    { name: "lng", label: "Longitud", type: "number" },
  ],
};
