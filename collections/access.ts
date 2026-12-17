import type { Access } from "payload";

export const isAuthed: Access = ({ req }) => Boolean(req.user);

/** Público: solo lo publicado. Usuarios autenticados: todo, incluidos los borradores. */
export const publishedOrAuthed: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });

export const authedWrite = { create: isAuthed, update: isAuthed, delete: isAuthed };
export const publicRead = { read: () => true, ...authedWrite };
export const draftRead = { read: publishedOrAuthed, ...authedWrite };

/** Opciones de un select a partir de un objeto clave → etiqueta. */
export const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
