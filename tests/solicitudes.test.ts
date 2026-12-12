import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/(site)/api/solicitudes/route";

const valid = { name: "Ana Pérez", phone: "809 555 1234", email: "ana@example.com", service: "Compra de propiedad", message: "Hola", source: "test" };

const send = (body: unknown, elapsedMs = 5000) =>
  POST(
    new Request("http://localhost/api/solicitudes", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify({ ...(body as object), elapsedMs }),
    }),
  );

describe("POST /api/solicitudes", () => {
  let info: ReturnType<typeof vi.spyOn>;
  const original = process.env.RESEND_API_KEY;
  beforeEach(() => {
    delete process.env.RESEND_API_KEY;
    info = vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
    if (original === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = original;
  });

  it("acepta una solicitud válida y no registra datos personales", async () => {
    const res = await send(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(info).toHaveBeenCalledTimes(1);
    const logged = JSON.stringify(info.mock.calls);
    expect(logged).not.toContain(valid.email);
    expect(logged).not.toContain(valid.phone);
  });

  it("rechaza datos inválidos con fieldErrors", async () => {
    const res = await send({ ...valid, email: "no-es-correo" });
    expect(res.status).toBe(400);
    expect((await res.json()).fieldErrors.email).toBeTruthy();
  });

  it("ignora el honeypot lleno con 200", async () => {
    const res = await send({ ...valid, website: "spam" });
    expect(res.status).toBe(200);
    expect(info).not.toHaveBeenCalled();
  });

  it("descarta envíos demasiado rápidos con 200", async () => {
    const res = await send(valid, 1000);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(info).not.toHaveBeenCalled();
  });

  it("responde 413 si el cuerpo supera 10 000 caracteres", async () => {
    expect((await send("x".repeat(10_001))).status).toBe(413);
  });

  it("responde 400 con JSON roto", async () => {
    expect((await send("{roto")).status).toBe(400);
  });
});
