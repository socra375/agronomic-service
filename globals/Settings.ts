import { revalidateSite } from "@/collections/revalidate";
import type { GlobalConfig } from "payload";

export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Configuración",
  admin: { group: "Ajustes" },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  // Sin borradores: el sitio lee siempre el último guardado; el historial permite volver atrás.
  versions: { max: 25 },
  hooks: { afterChange: [revalidateSite] },
  fields: [{ name: "logo", label: "Logo", type: "upload", relationTo: "media" }],
};
