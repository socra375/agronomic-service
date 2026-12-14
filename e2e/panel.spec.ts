import { expect, test, type Page } from "@playwright/test";
import { admin, photo } from "./env";

const title = `Casa de prueba ${Date.now()}`;
let slug = "";

async function login(page: Page) {
  await page.goto("/admin");
  await page.locator("#field-email").fill(admin.email);
  await page.locator("#field-password").fill(admin.password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveTitle(/Panel de Control/);
}

async function choose(page: Page, field: string, option: string) {
  await page.locator(`#field-${field}`).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

// El autoguardado también escribe borradores: se espera la respuesta de la publicación real.
async function publish(page: Page) {
  const saved = page.waitForResponse((r) => /\/api\/cms\/properties/.test(r.url()) && r.request().method() !== "GET" && /"_status":"published"/.test(r.request().postData() ?? ""));
  await page.getByRole("button", { name: "Publicar cambios" }).click();
  const res = await saved;
  expect(res.ok()).toBe(true);
  return ((await res.json()) as { doc: { slug: string } }).doc.slug;
}

// Serial: cada paso usa la propiedad creada en el anterior.
test.describe.configure({ mode: "serial" });

test("crear, subir foto y publicar una propiedad: aparece sin reconstruir", async ({ page }) => {
  await login(page);
  await page.goto("/admin/collections/properties/create");
  await page.locator("#field-title").fill(title);
  await page.locator("#field-price").fill("7500000");
  await choose(page, "operation", "Venta");
  await choose(page, "type", "Casa");
  await page.locator("#field-zone").click();
  await page.getByRole("option").first().click();

  await page.locator("#field-images").getByRole("button", { name: "Crear", exact: true }).click();
  const drawer = page.locator(".drawer--is-open");
  await drawer.locator(`input[type="file"]`).setInputFiles(photo);
  await drawer.locator("#field-alt").fill("Casa de prueba con jardín");
  await drawer.getByRole("button", { name: "Guardar" }).click();
  await expect(drawer).toHaveCount(0);

  slug = await publish(page);
  expect(slug).not.toBe("");

  await page.goto("/propiedades");
  await expect(page.getByRole("link", { name: new RegExp(title) }).first()).toBeVisible();
});

test("cambiar el precio se ve en el sitio", async ({ page }) => {
  await login(page);
  await page.goto("/admin/collections/properties");
  await page.getByRole("link", { name: title }).first().click();
  await page.locator("#field-price").fill("8100000");
  await publish(page);

  await page.goto(`/propiedades/${slug}`);
  await expect(page.getByText(/8,100,000/).first()).toBeVisible();
});

test("mandarla a la papelera la quita del sitio (404)", async ({ page }) => {
  await login(page);
  await page.goto("/admin/collections/properties");
  await page.getByRole("link", { name: title }).first().click();
  await page.locator(".doc-controls__popup .popup-button").click();
  await page.locator(".popup__content").getByRole("button", { name: "Eliminar" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar" }).click();
  await expect(page).toHaveURL(/\/admin\/collections\/properties(\?.*)?$/);
  await expect(page.getByText(/papelera/i).first()).toBeVisible();

  const res = await page.goto(`/propiedades/${slug}`);
  expect(res?.status()).toBe(404);
});
