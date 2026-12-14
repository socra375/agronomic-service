import { revalidatePath } from "next/cache";

/** Refresca el sitio público tras editar contenido, sin redesplegar. Fuera de Next (CLI, migraciones) no hace nada. */
export const revalidateSite = () => {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Sin contexto de Next: no hay caché que refrescar.
  }
};

/**
 * Con autoguardado se guarda un borrador cada pocos segundos. Un borrador que nunca se publicó
 * no cambia nada en el sitio, así que no se refresca. Publicar, despublicar, editar algo ya
 * publicado, mandar a la papelera o restaurar sí lo hacen.
 */
export const revalidateOnChange = ({ doc, previousDoc }: { doc?: { _status?: string }; previousDoc?: { _status?: string } }) => {
  if (doc?._status === "draft" && previousDoc?._status !== "published") return;
  revalidateSite();
};

export const revalidateHooks = { afterChange: [revalidateOnChange], afterDelete: [revalidateSite] };
