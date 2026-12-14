import { beforeEach, describe, expect, it, vi } from "vitest";
import { safePreviewPath } from "@/lib/preview";

const auth = vi.fn();
const enable = vi.fn();
vi.mock("@payload-config", () => ({ default: {} }));
vi.mock("payload", () => ({ getPayload: async () => ({ auth }) }));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), draftMode: async () => ({ enable }) }));

describe("safePreviewPath", () => {
  it("acepta rutas del sitio", () => {
    expect(safePreviewPath("/propiedades/x")).toBe("/propiedades/x");
    expect(safePreviewPath("/#servicios")).toBe("/#servicios");
  });
  it.each(["//evil.com", "https://evil.com", "javascript:alert(1)", "/\\evil.com", "", null, undefined, "propiedades/x", "/a\nb"])(
    "rechaza %j",
    (p) => expect(safePreviewPath(p)).toBeNull(),
  );
});

describe("GET /api/preview", () => {
  beforeEach(() => vi.clearAllMocks());

  it("sin sesión responde 401 y no activa el modo borrador", async () => {
    auth.mockResolvedValue({ user: null });
    const { GET } = await import("@/app/(site)/api/preview/route");
    const res = await GET(new Request("http://localhost/api/preview?path=/propiedades/x"));
    expect(res.status).toBe(401);
    expect(enable).not.toHaveBeenCalled();
  });

  it("con sesión activa el borrador y redirige", async () => {
    auth.mockResolvedValue({ user: { id: 1 } });
    const { GET } = await import("@/app/(site)/api/preview/route");
    const res = await GET(new Request("http://localhost/api/preview?path=/propiedades/x"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost/propiedades/x");
    expect(enable).toHaveBeenCalled();
  });

  it("con sesión pero ruta externa responde 400", async () => {
    auth.mockResolvedValue({ user: { id: 1 } });
    const { GET } = await import("@/app/(site)/api/preview/route");
    const res = await GET(new Request("http://localhost/api/preview?path=//evil.com"));
    expect(res.status).toBe(400);
    expect(enable).not.toHaveBeenCalled();
  });
});
