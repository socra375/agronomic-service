import { TriangleAlert } from "lucide-react";

/** Aviso: estas secciones no tienen borrador y se publican al guardar. */
export function NoDraftBanner() {
  return (
    <p className="ag-notice" role="note">
      <TriangleAlert size={20} aria-hidden />
      <span>
        <strong>Esta sección no tiene borrador.</strong> Lo que guardes se publica en el sitio de inmediato. Si te equivocas, abre «Versiones» para volver a una versión anterior.
      </span>
    </p>
  );
}

/**
 * Descripción de la entidad (la de siempre) más el aviso de «sin borrador».
 * Se usa en `admin.components.Description` / `elements.Description`.
 */
export function NoDraftDescription({ description }: { description?: unknown }) {
  const text = typeof description === "string" ? description : "";
  return (
    <div className="ag-desc">
      {text ? <p className="view-description">{text}</p> : null}
      <NoDraftBanner />
    </div>
  );
}
