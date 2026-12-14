import { draftMode } from "next/headers";

/** Aviso fijo mientras se ve el sitio con cambios sin publicar. */
export async function PreviewBar() {
  if (!(await draftMode()).isEnabled) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[300] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-bosque px-4 py-3 text-center text-sm text-marfil">
      <span>Estás viendo una vista previa con cambios sin publicar</span>
      {/* Enlace normal (no Link): debe pedir la ruta al servidor para borrar la cookie. */}
      <a href="/api/preview/exit" className="font-semibold underline underline-offset-4">
        Salir de la vista previa
      </a>
    </div>
  );
}
