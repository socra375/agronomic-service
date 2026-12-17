"use client";

import { useState } from "react";

export function DemoDataButton() {
  const [state, setState] = useState<"idle" | "loading" | "error">("idle");

  async function load() {
    setState("loading");
    try {
      const res = await fetch("/api/cms/seed-demo", { method: "POST", credentials: "same-origin" });
      if (!res.ok) throw new Error();
      window.location.reload();
    } catch {
      setState("error");
    }
  }

  return (
    <>
      <button type="button" className="btn btn--style-primary btn--size-medium" onClick={load} disabled={state === "loading"} aria-busy={state === "loading"}>
        {state === "loading" ? "Cargando…" : "Cargar datos de demostración"}
      </button>
      {state === "error" && (
        <p role="alert" style={{ marginTop: "0.75rem", color: "var(--theme-error-500)" }}>
          No se pudieron cargar los datos. Inténtalo de nuevo.
        </p>
      )}
    </>
  );
}
