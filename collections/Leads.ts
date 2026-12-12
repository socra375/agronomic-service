import type { CollectionConfig } from "payload";
import { isAuthed } from "./access";

export const Leads: CollectionConfig = {
  slug: "leads",
  labels: { singular: "Solicitud", plural: "Solicitudes" },
  admin: { useAsTitle: "name", defaultColumns: ["name", "phone", "service", "status", "createdAt"] },
  defaultSort: "-createdAt",
  // Crear solo desde el servidor (Local API con overrideAccess): nunca por la API REST pública.
  access: { create: () => false, read: isAuthed, update: isAuthed, delete: isAuthed },
  fields: [
    { name: "name", label: "Nombre", type: "text", required: true },
    { name: "phone", label: "Teléfono", type: "text" },
    { name: "email", label: "Correo", type: "email" },
    { name: "service", label: "Servicio", type: "text" },
    { name: "message", label: "Mensaje", type: "textarea" },
    { name: "source", label: "Origen", type: "text" },
    {
      name: "status",
      label: "Estado",
      type: "select",
      defaultValue: "nueva",
      options: [
        { value: "nueva", label: "Nueva" },
        { value: "atendida", label: "Atendida" },
      ],
    },
    { name: "ipHash", label: "Huella de IP", type: "text", admin: { readOnly: true, disableListColumn: true } },
  ],
};
