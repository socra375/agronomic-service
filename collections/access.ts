import type { Access, Where } from "payload";

export const isAuthed: Access = ({ req }) => Boolean(req.user);

/**
 * Público: solo lo publicado y fuera de la papelera (`?trash=true` en la API no debe saltarse esto).
 * Usuarios autenticados: todo, incluidos los borradores y la papelera.
 */
export const publishedOrAuthed: Access = ({ req }) => {
  const visible: Where = { and: [{ _status: { equals: "published" } }, { deletedAt: { exists: false } }] };
  return req.user ? true : visible;
};

/** Lectura pública de lo que no tiene borradores: todo menos lo que está en la papelera. */
const notTrashedOrAuthed: Access = ({ req }) => (req.user ? true : { deletedAt: { exists: false } });

export const authedWrite = { create: isAuthed, update: isAuthed, delete: isAuthed };
export const publicRead = { read: notTrashedOrAuthed, ...authedWrite };
export const draftRead = { read: publishedOrAuthed, ...authedWrite };

/** Opciones de un select a partir de un objeto clave → etiqueta. */
export const options = (labels: Record<string, string>) => Object.entries(labels).map(([value, label]) => ({ value, label }));
