"use client";

import { useDocumentInfo } from "@payloadcms/ui";

const statuses: Record<string, string> = { nueva: "Nueva", atendida: "Atendida", descartada: "Descartada" };

/** Insignia del estado que se actualiza al guardar la ficha (la cabecera no se vuelve a pedir al servidor). */
export function LiveStatusBadge({ initial }: { initial?: string | null }) {
  const saved = useDocumentInfo().savedDocumentData as { status?: string } | undefined;
  const key = [saved?.status, initial].find((s) => s && statuses[s]) ?? "nueva";
  return <span className={`ag-badge ag-badge--${key}`}>{statuses[key]}</span>;
}
