import type { CollectionConfig } from "payload";
import { isAuthed } from "./access";
import { assertFirstUserAllowed } from "./admin-guard";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Usuario", plural: "Usuarios" },
  auth: true,
  admin: { useAsTitle: "name", defaultColumns: ["name", "email"] },
  access: { read: isAuthed, create: isAuthed, update: isAuthed, delete: isAuthed },
  hooks: { beforeChange: [assertFirstUserAllowed] },
  fields: [{ name: "name", label: "Nombre", type: "text" }],
};
