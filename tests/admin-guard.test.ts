import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertFirstUserAllowed } from "@/collections/admin-guard";

const MENSAJE = "Solo el correo autorizado puede crear la primera cuenta.";
const create = (email: string, user?: unknown) => () =>
  assertFirstUserAllowed({ operation: "create", data: { email }, req: { user } });

describe("assertFirstUserAllowed", () => {
  const original = process.env.ADMIN_EMAIL;
  beforeEach(() => {
    process.env.ADMIN_EMAIL = "Admin@Example.com";
  });
  afterEach(() => {
    if (original === undefined) delete process.env.ADMIN_EMAIL;
    else process.env.ADMIN_EMAIL = original;
  });

  it("rechaza un correo distinto sin sesión", () => {
    expect(create("otro@example.com")).toThrow(MENSAJE);
  });

  it("acepta el correo autorizado ignorando mayúsculas y espacios", () => {
    expect(create("  ADMIN@example.COM ")).not.toThrow();
  });

  it("no comprueba el correo si ya hay un usuario autenticado", () => {
    expect(create("otro@example.com", { id: 1 })).not.toThrow();
  });

  it("rechaza si ADMIN_EMAIL no está definido", () => {
    delete process.env.ADMIN_EMAIL;
    expect(create("admin@example.com")).toThrow(MENSAJE);
  });
});
