import { describe, expect, it } from "vitest";
import { homeSections, resolveSectionHref, visibleNav } from "@/lib/nav";

describe("menú y secciones de servicios", () => {
  it("sin servicios, oculta Servicios y Asesoría", () => {
    const labels = visibleNav(homeSections([])).map((i) => i.label);
    expect(labels).not.toContain("Servicios");
    expect(labels).not.toContain("Asesoría");
    expect(labels).toContain("Propiedades");
  });

  it("muestra cada sección solo si tiene servicios de su modalidad", () => {
    const labels = visibleNav(homeSections([{ mode: "portafolio" }])).map((i) => i.label);
    expect(labels).toContain("Servicios");
    expect(labels).not.toContain("Asesoría");
  });

  it("un enlace a una sección vacía lleva al formulario", () => {
    const vacia = homeSections([]);
    expect(resolveSectionHref("/#servicios", vacia)).toBe("/#solicitar");
    expect(resolveSectionHref("/#asesoria", vacia)).toBe("/#solicitar");
    expect(resolveSectionHref("/propiedades", vacia)).toBe("/propiedades");
    expect(resolveSectionHref("/#servicios", homeSections([{ mode: "portafolio" }]))).toBe("/#servicios");
  });
});
