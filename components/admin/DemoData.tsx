import type { ServerProps } from "payload";
import { DemoDataButton } from "./DemoDataButton";

/** Aviso en el inicio del panel: solo mientras no haya ninguna propiedad. */
export async function DemoData({ payload }: ServerProps) {
  const { totalDocs } = await payload.count({ collection: "properties" });
  if (totalDocs > 0) return null;
  return (
    <div style={{ marginBottom: "2rem" }}>
      <p style={{ marginBottom: "1rem" }}>
        Aún no hay propiedades. Para ver el sitio con contenido mientras llega el real, carga los datos de demostración.
        Recuerda borrarlos antes del lanzamiento.
      </p>
      <DemoDataButton />
    </div>
  );
}
