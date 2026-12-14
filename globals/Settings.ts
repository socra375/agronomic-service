import { revalidateSite } from "@/collections/revalidate";
import type { GlobalConfig } from "payload";

export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Configuración",
  admin: { group: "Ajustes" },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  hooks: { afterChange: [revalidateSite] },
  fields: [{ name: "logo", label: "Logo", type: "upload", relationTo: "media" }],
};
