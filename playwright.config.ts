import { defineConfig, devices } from "@playwright/test";
import { exigirBaseLocal } from "./e2e/solo-local";

// Antes de que webServer ejecute `migrate:fresh`.
exigirBaseLocal();

const port = 3200;
const baseURL = `http://localhost:${port}`;
// Solo en local, donde Chromium viene preinstalado; en CI se instala con `playwright install`.
const executablePath = process.env.PW_CHROMIUM_PATH;

export default defineConfig({
  testDir: "e2e",
  globalSetup: "./e2e/global-setup.ts",
  // Un solo trabajador: todas las pruebas comparten una misma base de datos.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL, locale: "es-DO", trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], launchOptions: executablePath ? { executablePath } : {} } }],
  // Requiere `npm run build` previo. La base se recrea antes de arrancar para no arrastrar datos.
  webServer: {
    // Sin internet en el sembrado: fotos de degradado, pruebas rápidas y estables.
    env: { SEED_OFFLINE: "1" },
    command: `npx payload migrate:fresh --force-accept-warning && npm run start -- -p ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
