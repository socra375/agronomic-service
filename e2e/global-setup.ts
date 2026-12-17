import { request } from "@playwright/test";
import { mkdirSync } from "node:fs";
import sharp from "sharp";
import { admin, baseURL, photo } from "./env";

// Con el servidor ya arrancado sobre una base nueva: primer usuario, datos de demostración y una foto de prueba.
export default async function globalSetup() {
  mkdirSync("e2e/.tmp", { recursive: true });
  await sharp({ create: { width: 1200, height: 800, channels: 3, background: "#5E8C61" } }).jpeg().toFile(photo);

  // La API del panel exige Origin cuando hay sesión (protección CSRF).
  const api = await request.newContext({ baseURL, extraHTTPHeaders: { Origin: baseURL }, timeout: 120_000 });
  const register = await api.post("/api/cms/users/first-register", {
    data: { ...admin, "confirm-password": admin.password, name: "Administración" },
  });
  if (!register.ok()) throw new Error(`No se pudo crear el primer usuario: ${register.status()} ${await register.text()}`);

  const seed = await api.post("/api/cms/seed-demo");
  if (!seed.ok()) throw new Error(`No se pudo cargar la demostración: ${seed.status()} ${await seed.text()}`);
  await api.dispose();
}
