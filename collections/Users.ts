import type { CollectionConfig } from "payload";
import { isAuthed } from "./access";
import { assertFirstUserAllowed } from "./admin-guard";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Usuario", plural: "Usuarios" },
  auth: { cookies: { secure: process.env.NODE_ENV === "production", sameSite: "Lax" } },
  admin: {
    group: "Ajustes",
    useAsTitle: "name",
    description: "Las personas que pueden entrar a este panel. Quien aparece aquí puede cambiar todo el contenido del sitio, así que crea cuentas solo para personas de confianza.",
    defaultColumns: ["name", "email", "updatedAt"],
  },
  access: { read: isAuthed, create: isAuthed, update: isAuthed, delete: isAuthed },
  hooks: { beforeChange: [assertFirstUserAllowed] },
  fields: [{ name: "name", label: "Nombre", type: "text" }],
};
