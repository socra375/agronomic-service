import { revalidatePath } from "next/cache";

/** Refresca el sitio público tras editar contenido, sin redesplegar. Fuera de Next (CLI, migraciones) no hace nada. */
export const revalidateSite = () => {
  try {
    revalidatePath("/", "layout");
  } catch {
    // Sin contexto de Next: no hay caché que refrescar.
  }
};

export const revalidateHooks = { afterChange: [revalidateSite], afterDelete: [revalidateSite] };
