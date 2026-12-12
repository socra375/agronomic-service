import { describe, expect, it } from "vitest";
import { leadSchema } from "@/lib/lead-schema";

const base = { name: "Ana Pérez", phone: "809 555 1234", service: "Mantenimiento" };

describe("formulario", () => {
  it("exige correo", () => {
    expect(leadSchema.safeParse({ ...base, email: "" }).success).toBe(false);
    expect(leadSchema.safeParse({ ...base, email: "ana@example.com" }).success).toBe(true);
  });
});
