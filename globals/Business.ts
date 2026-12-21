import { revalidateSite } from "@/collections/revalidate";
import type { Field, GlobalConfig } from "payload";
import { httpsUrl } from "@/collections/validate-url";
import { options } from "@/collections/access";
import { businessDefaults as s } from "@/lib/site-config";

const text = (
  name: string,
  label: string,
  defaultValue: string,
  type: "text" | "textarea" | "email" = "text",
  description?: string,
) => ({ name, label, type, defaultValue, admin: { description } }) as Field;

export const Business: GlobalConfig = {
  slug: "business",
  label: "Información del negocio",
  admin: {
    group: "Ajustes",
    description: "Los datos de contacto que se ven en el sitio: teléfono, correo, dirección, horario y redes. El número de WhatsApp es al que llegan los mensajes de los botones del sitio.",
    components: { elements: { Description: "/components/admin/NoDraftNotice#NoDraftDescription", SaveButton: "/components/admin/ConfirmSave#ConfirmSave" } },
  },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  // Sin borradores: el sitio lee siempre el último guardado; el historial permite volver atrás.
  versions: { max: 25 },
  hooks: { afterChange: [revalidateSite] },
  fields: [
    text("name", "Nombre legal", s.name),
    text("shortName", "Nombre corto", s.shortName),
    text("tagline", "Lema", s.tagline),
    text("description", "Descripción", s.description, "textarea"),
    text("phone", "Teléfono", s.contact.phone),
    text("email", "Correo", s.contact.email, "email"),
    text("address", "Dirección", s.contact.address),
    text("hours", "Horario", s.contact.hours),
    { name: "lat", label: "Latitud", type: "number", defaultValue: s.contact.lat },
    { name: "lng", label: "Longitud", type: "number", defaultValue: s.contact.lng },
    text("whatsapp", "WhatsApp", s.whatsapp, "text", "Formato internacional sin «+» ni espacios (ej. 18095551234)."),
    {
      name: "social",
      label: "Redes sociales",
      type: "array",
      defaultValue: s.social.map(({ name, href, icon }) => ({ name, url: href, icon })),
      fields: [
        { name: "name", label: "Nombre", type: "text", required: true },
        { name: "url", label: "Enlace", type: "text", required: true, validate: httpsUrl },
        { name: "icon", label: "Icono", type: "select", required: true, options: options({ instagram: "Instagram", facebook: "Facebook" }) },
      ],
    },
  ],
};
