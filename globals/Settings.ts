import { revalidateSite } from "@/collections/revalidate";
import type { GlobalConfig } from "payload";

export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Configuración",
  admin: {
    group: "Ajustes",
    description: "El logo que se ve arriba en el sitio. Si lo dejas vacío, el sitio muestra el nombre escrito en letras.",
    components: { elements: { Description: "/components/admin/NoDraftNotice#NoDraftDescription", SaveButton: "/components/admin/ConfirmSave#ConfirmSave" } },
  },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  // Sin borradores: el sitio lee siempre el último guardado; el historial permite volver atrás.
  versions: { max: 25 },
  hooks: { afterChange: [revalidateSite] },
  fields: [{ name: "logo", label: "Logo", type: "upload", relationTo: "media" }],
};
