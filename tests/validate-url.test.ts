import { describe, expect, it } from "vitest";
import { httpsUrl, pathOrHttpsUrl } from "@/collections/validate-url";

// Los validadores de Payload reciben (valor, opciones); aquí solo importa el valor.
const run = (fn: typeof httpsUrl, v: string) => (fn as (v: string) => unknown)(v);

describe("validación de enlaces", () => {
  it("redes: solo https://", () => {
    expect(run(httpsUrl, "https://instagram.com/x")).toBe(true);
    for (const bad of ["javascript:alert(1)", "http://x.com", "//x.com", "data:text/html,a", "instagram.com"]) {
      expect(run(httpsUrl, bad)).toMatch(/https:\/\//);
    }
  });

  it("diapositivas: ruta del sitio o https://", () => {
    for (const ok of ["/#servicios", "/propiedades/x", "https://x.com/a"]) expect(run(pathOrHttpsUrl, ok)).toBe(true);
    for (const bad of ["javascript:alert(1)", "//evil.com", "http://x.com", "propiedades"]) expect(run(pathOrHttpsUrl, bad)).not.toBe(true);
  });
});
