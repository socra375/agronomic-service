"use client";

import { LayoutGrid, Table2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

type Mode = "cards" | "table";
const KEY = "ag-list-view";

const read = (): Mode => {
  try {
    return localStorage.getItem(KEY) === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
};

/**
 * Conmutador «Tarjetas / Tabla». No toca la tabla de Payload: solo marca la lista con
 * `data-ag-view` y el CSS oculta una de las dos vistas. Dentro de un cajón (selector) no hace nada.
 */
export function ViewToggle({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("cards");
  const [inDrawer, setInDrawer] = useState(false);

  useEffect(() => {
    setInDrawer(Boolean(root.current?.closest(".drawer, .modal")));
    setMode(read());
  }, []);

  useEffect(() => {
    const host = root.current?.closest<HTMLElement>(".collection-list") ?? document.body;
    if (inDrawer) return;
    host.dataset.agView = mode;
    return () => {
      delete host.dataset.agView;
    };
  }, [mode, inDrawer]);

  const choose = (m: Mode) => {
    setMode(m);
    try {
      localStorage.setItem(KEY, m);
    } catch {
      /* sin almacenamiento: la preferencia dura solo esta visita */
    }
  };

  if (inDrawer) return <div ref={root} hidden />;
  return (
    <div ref={root} className="ag-viewbar">
      <div role="group" aria-label="Cómo ver la lista" className="ag-seg">
        <button type="button" className="ag-seg__btn" aria-pressed={mode === "cards"} onClick={() => choose("cards")}>
          <LayoutGrid size={18} aria-hidden /> Tarjetas
        </button>
        <button type="button" className="ag-seg__btn" aria-pressed={mode === "table"} onClick={() => choose("table")}>
          <Table2 size={18} aria-hidden /> Tabla
        </button>
      </div>
      <div className="ag-viewbar__cards">{children}</div>
    </div>
  );
}
