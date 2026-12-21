import type { CollectionConfig } from "payload";
import { isAuthed } from "./access";

export const Leads: CollectionConfig = {
  slug: "leads",
  labels: { singular: "Solicitud", plural: "Solicitudes" },
  admin: {
    group: "Solicitudes",
    useAsTitle: "name",
    description: "Los mensajes de personas que llenan el formulario del sitio. Solo puedes cambiar el estado: márcala como atendida cuando respondas. No se ven en el sitio.",
    defaultColumns: ["name", "phone", "service", "status", "createdAt"],
    components: { Description: "/components/admin/LeadParts#LeadDescription" },
  },
  defaultSort: "-createdAt",
  // Crear solo desde el servidor (Local API con overrideAccess): nunca por la API REST pública.
  access: { create: () => false, read: isAuthed, update: isAuthed, delete: isAuthed },
  fields: [
    { name: "name", label: "Nombre", type: "text", required: true, admin: { readOnly: true }, access: { update: () => false } },
    { name: "phone", label: "Teléfono", type: "text", admin: { readOnly: true, components: { Cell: "/components/admin/LeadParts#PhoneCell" } }, access: { update: () => false } },
    { name: "email", label: "Correo", type: "email", admin: { readOnly: true }, access: { update: () => false } },
    { name: "service", label: "Servicio", type: "text", admin: { readOnly: true }, access: { update: () => false } },
    { name: "message", label: "Mensaje", type: "textarea", admin: { readOnly: true }, access: { update: () => false } },
    { name: "source", label: "Origen", type: "text", admin: { readOnly: true }, access: { update: () => false } },
    {
      name: "status",
      label: "Estado",
      type: "select",
      defaultValue: "nueva",
      admin: { description: "Márcala como atendida cuando respondas, o descártala si no necesita respuesta.", components: { Cell: "/components/admin/LeadParts#StatusCell" } },
      options: [
        { value: "nueva", label: "Nueva" },
        { value: "atendida", label: "Atendida" },
        { value: "descartada", label: "Descartada" },
      ],
    },
    { name: "ipHash", label: "Huella de IP", type: "text", admin: { readOnly: true, disableListColumn: true }, access: { update: () => false } },
  ],
};
