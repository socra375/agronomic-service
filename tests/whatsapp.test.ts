import { describe, expect, it } from "vitest";
import { waLink } from "@/lib/whatsapp";

describe("waLink", () => {
  it("sin número abre el selector y codifica el texto", () => {
    const link = waLink("Hola, ñ & ?");
    expect(link.startsWith("https://wa.me/?text=")).toBe(true);
    expect(link).toBe(`https://wa.me/?text=${encodeURIComponent("Hola, ñ & ?")}`);
    expect(link).not.toContain("& ?");
  });
});
