/**
 * Genera las capturas de docs/img/ para docs/manual-del-panel.md.
 *
 * Qué necesita: el sitio en marcha (por defecto http://localhost:3200) sobre una base recién migrada
 * y arrancado con ADMIN_EMAIL=admin@example.com y con SEED_OFFLINE=1 (fotos de degradado, sin internet):
 *
 *   npx payload migrate:fresh --force-accept-warning
 *   SEED_OFFLINE=1 npm run start -- -p 3200        (tras `npm run build`)
 *   PW_CHROMIUM_PATH=/ruta/a/chromium npx tsx scripts/capturas-manual.ts   (PW_CHROMIUM_PATH solo si Chromium no es el de Playwright)
 *
 * Crea la primera cuenta, carga la demostración y recorre el panel. Escribe PNG de 1280 px de ancho
 * (escritorio) y de 390 px (teléfono, prefijo «movil-»), optimizados con sharp.
 */
import { chromium, type Locator, type Page } from "@playwright/test";
import { mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { exigirBaseLocal } from "../e2e/solo-local";

exigirBaseLocal();

const base = process.env.BASE_URL ?? "http://localhost:3200";
// Lo que se ve en pantalla es siempre este correo: el servidor debe arrancar con ADMIN_EMAIL=admin@example.com.
const email = "admin@example.com";
// Contraseña fija de prueba: solo sirve en una base local desechable (el script rechaza bases y sitios remotos).
const password = "Manual-Clave-12345";
if (!["localhost", "127.0.0.1"].includes(new URL(base).hostname)) throw new Error(`BASE_URL (${base}) debe ser localhost o 127.0.0.1.`);
const out = path.resolve(import.meta.dirname, "../docs/img");
mkdirSync(out, { recursive: true });

type Clip = { x: number; y: number; width: number; height: number };

/** Guarda una captura: la página, un recorte de ella o un elemento. */
async function save(target: Page | Locator, name: string, clip?: Clip) {
  const raw = await ("goto" in target ? target.screenshot({ clip }) : target.screenshot());
  await sharp(raw).png({ palette: true, quality: 80, effort: 10, compressionLevel: 9 }).toFile(path.join(out, `${name}.png`));
  console.log("  ", name);
}

async function settle(page: Page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(400);
}

async function open(page: Page, url: string) {
  await page.goto(`${base}${url}`);
  await settle(page);
}

async function login(page: Page) {
  await open(page, "/admin");
  await page.locator("#field-email").fill(email);
  await page.locator("#field-password").fill(password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await page.waitForURL(/\/admin\/?$/);
  await settle(page);
}

/** Abre el primer registro de una lista. */
async function firstRow(page: Page, collection: string) {
  await open(page, `/admin/collections/${collection}`);
  await page.locator("table tbody tr").first().locator("a").first().click();
  await page.waitForURL(new RegExp(`/collections/${collection}/\\d+`));
  await settle(page);
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "es-DO", colorScheme: "light" });
const page = await desktop.newPage();

console.log("Acceso");
await open(page, "/admin");
if (page.url().includes("create-first-user")) {
  await page.locator("#field-email").fill(email);
  await page.locator("#field-password").fill(password);
  await page.locator("#field-confirm-password").fill(password);
  await page.locator("#field-name").fill("Administración");
  await save(page, "01-primera-cuenta");
  await page.getByRole("button", { name: "Crear" }).click();
  await page.waitForURL(/\/admin\/?$/);
  await settle(page);
} else {
  await login(page);
}

// Con la base vacía el inicio ofrece cargar la demostración.
const demo = page.getByRole("button", { name: /datos de demostración/i });
if (await demo.count()) {
  await save(page, "02-inicio-vacio");
  const seeded = page.waitForResponse((r) => r.url().includes("/api/cms/seed-demo"), { timeout: 120_000 });
  await demo.click();
  await seeded;
  await open(page, "/admin");
}

console.log("Inicio");
await save(page, "03-inicio");

console.log("Entrar y salir");
await open(page, "/admin/logout");
await open(page, "/admin/login");
await page.locator("#field-email").fill(email);
await save(page, "04-entrar");
await open(page, "/admin/forgot");
await page.locator("#field-email").fill(email);
await save(page, "05-olvide-contrasena");
await login(page);

console.log("Propiedades");
await open(page, "/admin/collections/properties");
await save(page, "10-propiedades-lista");
await open(page, "/admin/collections/properties/create");
await page.locator("#field-title").fill("Casa con piscina en Punta Cana");
await page.locator("#field-price").fill("8500000");
await save(page, "11-propiedad-nueva");
// El panel guarda un borrador solo al escribir: se manda a la papelera (así también se ve el paso 21 del manual).
await page.waitForURL(/\/collections\/properties\/\d+/, { timeout: 20_000 });
await settle(page);
await page.locator(".doc-controls__popup .popup-button").click();
await page.locator(".popup__content").getByRole("button", { name: "Eliminar" }).click();
await save(page, "19a-eliminar-confirmar");
await page.getByRole("dialog").getByRole("button", { name: "Confirmar" }).click();
await page.waitForURL(/\/admin\/collections\/properties(\?.*)?$/);
await settle(page);

await firstRow(page, "properties");
const propertyUrl = page.url();
await save(page, "12-propiedad-editar");
await save(page.locator("#field-images"), "13-propiedad-fotos");
await save(page.locator(".field-type.select").filter({ hasText: "Disponibilidad" }), "14-propiedad-disponibilidad");
await page.locator("#field-operation").scrollIntoViewIfNeeded();
await page.mouse.wheel(0, 150);
await page.waitForTimeout(300);
await save(page, "12b-propiedad-detalles");
await page.evaluate(() => window.scrollTo(0, 0));
await page.locator("#field-images").scrollIntoViewIfNeeded();
await page.locator("#field-images").scrollIntoViewIfNeeded();
await page.locator("#field-images").getByRole("button", { name: "Crear", exact: true }).click();
await page.locator(".drawer--is-open").waitFor();
await settle(page);
await save(page, "15-subir-foto");
await page.keyboard.press("Escape");
await page.locator(".drawer--is-open").waitFor({ state: "detached" }).catch(() => {});

// Una publicación real, para que exista el historial de versiones.
await page.locator("#field-price").fill("7600000");
await page.getByRole("button", { name: "Publicar cambios" }).click();
await page.waitForTimeout(1500);
await settle(page);
await page.evaluate(() => window.scrollTo(0, 0));
await save(page, "16-propiedad-publicar");
await page.locator(".doc-controls__popup .popup-button").click();
await save(page, "17-propiedad-menu", { x: 640, y: 160, width: 640, height: 240 });
await page.keyboard.press("Escape");
await open(page, `${new URL(propertyUrl).pathname}/versions`);
await save(page, "18-propiedad-versiones");
await open(page, "/admin/collections/properties/trash");
await save(page, "19-propiedades-papelera");

console.log("Servicios");
await open(page, "/admin/collections/services");
await save(page, "20-servicios-lista");
await firstRow(page, "services");
await save(page, "21-servicio-editar");

console.log("Galería");
await open(page, "/admin/collections/gallery");
await save(page, "22-galeria-lista");
await firstRow(page, "gallery");
await save(page, "23-galeria-editar");

console.log("Inicio del sitio, zonas y textos");
await open(page, "/admin/collections/hero-slides");
await save(page, "24-diapositivas");
await open(page, "/admin/collections/zones");
await save(page, "25-zonas");
await open(page, "/admin/globals/page-content");
await save(page, "26-textos");
await open(page, "/admin/globals/business");
await save(page, "27-negocio");
await open(page, "/admin/globals/settings");
await save(page, "28-logo");

console.log("Solicitudes");
// Una solicitud real desde el formulario del sitio, para tener algo que mostrar.
const form = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, locale: "es-DO" })).newPage();
await form.goto(`${base}/propiedades`);
await form.locator('a[href^="/propiedades/"]').first().click();
const f = form.locator("form").filter({ has: form.getByLabel("Nombre completo") }).last();
await f.getByLabel("Nombre completo").fill("María Pérez");
await f.getByLabel("Teléfono").fill("809 555 0100");
await f.getByLabel("Correo electrónico").fill("maria@example.com");
await f.getByLabel("Servicio de interés").selectOption({ index: 1 });
await form.waitForTimeout(3200);
await f.getByRole("button", { name: /enviar|solicitar/i }).click();
await form.getByText("Gracias, recibimos tu solicitud").waitFor();
await form.close();
await open(page, "/admin/collections/leads");
await save(page, "29-solicitudes-lista");
await firstRow(page, "leads");
await save(page, "30-solicitud-estado");

console.log("Imágenes");
await open(page, "/admin/collections/media");
await save(page, "31-imagenes");

console.log("Teléfono");
const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: "es-DO", colorScheme: "light", deviceScaleFactor: 1, hasTouch: true, isMobile: true });
const m = await phone.newPage();
await open(m, "/admin");
await m.locator("#field-email").fill(email);
await m.locator("#field-password").fill(password);
await m.getByRole("button", { name: "Iniciar sesión" }).click();
await m.waitForURL(/\/admin\/?$/);
await settle(m);
await save(m, "movil-1-inicio");
await m.getByRole("button", { name: "Abrir Menú" }).last().click();
await m.waitForTimeout(500);
await save(m, "movil-2-menu");
await open(m, new URL(propertyUrl).pathname);
await save(m, "movil-3-propiedad");

await browser.close();

const total = readdirSync(out).reduce((n, f) => n + statSync(path.join(out, f)).size, 0);
console.log(`Listo: ${readdirSync(out).length} imágenes, ${(total / 1024 / 1024).toFixed(2)} MB en docs/img`);
