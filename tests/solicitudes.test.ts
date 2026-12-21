import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// La base de datos se simula: `leads` es un arreglo y `count` devuelve cuántos hay.
const leads: Record<string, unknown>[] = [];
const create = vi.fn(async ({ data }: { data: Record<string, unknown> }) => void leads.push(data));
const count = vi.fn(async () => ({ totalDocs: leads.length }));
vi.mock("payload", () => ({ getPayload: async () => ({ create, count }) }));
vi.mock("@payload-config", () => ({ default: {} }));
vi.mock("@/lib/data", () => ({ getBusiness: async () => ({ email: "info@example.com" }) }));

import { POST } from "@/app/(site)/api/solicitudes/route";

const valid = { name: "Ana Pérez", phone: "809 555 1234", email: "ana@example.com", service: "Compra de propiedad", message: "Hola", source: "test" };

const send = (body: unknown, elapsedMs = 5000, ip = "203.0.113.7, 10.0.0.1") =>
  POST(
    new Request("http://localhost/api/solicitudes", {
      method: "POST",
      headers: { "x-forwarded-for": ip, "content-type": "application/json" },
      body: typeof body === "string" ? body : JSON.stringify({ ...(body as object), elapsedMs }),
    }),
  );

describe("POST /api/solicitudes", () => {
  let info: ReturnType<typeof vi.spyOn>;
  const original = process.env.RESEND_API_KEY;
  beforeEach(() => {
    leads.length = 0;
    create.mockClear();
    process.env.PAYLOAD_SECRET = "secreto-de-prueba";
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

  it("responde 415 si el Content-Type no es JSON", async () => {
    const res = await POST(new Request("http://localhost/api/solicitudes", { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify(valid) }));
    expect(res.status).toBe(415);
    expect(await res.json()).toEqual({ ok: false, error: "Formato no admitido." });
  });

  it("responde 400 con JSON roto", async () => {
    expect((await send("{roto")).status).toBe(400);
  });

  it("guarda la solicitud con la huella de la IP y nunca la IP", async () => {
    expect((await send(valid)).status).toBe(200);
    expect(create).toHaveBeenCalledTimes(1);
    const data = create.mock.calls[0][0].data;
    expect(data).toMatchObject({ name: valid.name, phone: valid.phone, email: valid.email });
    expect(data.ipHash).toMatch(/^[0-9a-f]{64}$/);
    expect(JSON.stringify(data)).not.toContain("203.0.113.7");
  });

  it("responde 429 al sexto envío desde la misma IP", async () => {
    for (let i = 0; i < 5; i++) expect((await send(valid)).status).toBe(200);
    const res = await send(valid);
    expect(res.status).toBe(429);
    expect((await res.json()).error).toBe("Demasiadas solicitudes. Intenta de nuevo en unos minutos.");
    expect(leads).toHaveLength(5);
  });

  it("responde 500 genérico y no registra datos personales si guardar falla", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    create.mockRejectedValueOnce(new Error(`falló con ${valid.email}`));
    const res = await send(valid);
    expect(res.status).toBe(500);
    expect((await res.json()).ok).toBe(false);
    expect(JSON.stringify(error.mock.calls)).not.toContain(valid.email);
  });

  it("si el correo falla después de guardar responde 200 y no reintenta guardar", async () => {
    process.env.RESEND_API_KEY = "re_test";
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubGlobal("fetch", vi.fn(async () => new Response(`error con ${valid.email}`, { status: 500 })));
    const res = await send(valid);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(create).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(error.mock.calls)).not.toContain(valid.email);
    vi.unstubAllGlobals();
  });
});
