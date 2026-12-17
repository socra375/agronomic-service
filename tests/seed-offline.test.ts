import type { Payload } from "payload";
import { afterEach, expect, it, vi } from "vitest";
import { seedDemo } from "@/lib/seed";

afterEach(() => vi.unstubAllEnvs());

it("con SEED_OFFLINE=1 el sembrado no llama a fetch", async () => {
  vi.stubEnv("SEED_OFFLINE", "1");
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const payload = { count: async () => ({ totalDocs: 0 }), create: async () => ({ id: 1 }) } as unknown as Payload;
  const res = await seedDemo(payload);
  expect(res.seeded).toBe(true);
  expect(fetchMock).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});
