import type { GlobalConfig } from "payload";

export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Configuración",
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [{ name: "logo", label: "Logo", type: "upload", relationTo: "media" }],
};
