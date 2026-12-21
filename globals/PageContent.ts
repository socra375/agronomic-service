import { revalidateSite } from "@/collections/revalidate";
import type { Field, GlobalConfig } from "payload";
import { content as c } from "@/lib/content";

const labels: Record<string, string> = { eyebrow: "Sobretítulo", title: "Título", subtitle: "Subtítulo", intro: "Introducción" };

/** Campos de texto de una sección, con el texto actual de lib/content.ts como valor por defecto. */
const texts = (values: Record<string, string>): Field[] =>
  Object.entries(values).map(([name, defaultValue]) => ({
    name,
    label: labels[name] ?? name,
    type: name === "eyebrow" || name === "title" ? "text" : "textarea",
    defaultValue,
  }) as Field);

const section = (name: string, label: string, values: Record<string, string>, extra: Field[] = []): Field => ({
  name,
  label,
  type: "group",
  hooks: { afterChange: [revalidateSite] },
  fields: [...texts(values), ...extra],
});

const image = (label: string): Field => ({
  name: "image",
  label,
  type: "upload",
  relationTo: "media",
  admin: { description: "Opcional: si está vacía, el sitio usa la foto de ejemplo." },
});

const { values, eyebrow: aboutEyebrow, title: aboutTitle, intro: aboutIntro } = c.about;
const about = { eyebrow: aboutEyebrow, title: aboutTitle, intro: aboutIntro };
const cta = { eyebrow: c.cta.eyebrow, title: c.cta.title };

export const PageContent: GlobalConfig = {
  slug: "page-content",
  label: "Textos de las páginas",
  admin: {
    group: "Ajustes",
    description: "Los títulos y los párrafos de cada parte del sitio. Cada sección tiene sus textos y, en algunas, una foto. Si dejas un texto vacío, el sitio usa el de siempre.",
    components: { elements: { Description: "/components/admin/NoDraftNotice#NoDraftDescription", SaveButton: "/components/admin/ConfirmSave#ConfirmSave" } },
  },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  // Sin borradores: el sitio lee siempre el último guardado; el historial permite volver atrás.
  versions: { max: 25 },
  fields: [
    section("hero", "Inicio (portada)", c.hero),
    section("services", "Servicios", c.services),
    section("consult", "Asesoría", c.consult),
    section("catalog", "Catálogo", c.catalog),
    section("zones", "Zonas", c.zones),
    section("gallery", "Galería", c.gallery),
    section("about", "Quiénes somos", about, [
      {
        name: "values",
        label: "Valores",
        type: "array",
        defaultValue: values,
        fields: [
          { name: "title", label: "Título", type: "text", required: true },
          { name: "text", label: "Texto", type: "textarea", required: true },
        ],
      },
      image("Imagen"),
    ]),
    section("cta", "Llamada a la acción", cta, [image("Imagen")]),
    section("request", "Solicitud de servicio", c.request),
  ],
};
