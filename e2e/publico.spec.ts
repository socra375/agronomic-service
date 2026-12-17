import { expect, test } from "@playwright/test";

const total = (text: string | null) => Number(/\d+/.exec(text ?? "")?.[0]);

test("la portada carga y muestra propiedades", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Jardinería y bienes raíces");
  await expect(page.locator('a[href^="/propiedades/"]').first()).toBeVisible();
});

test("filtrar por «Venta» y por precio cambia los resultados", async ({ page }) => {
  await page.goto("/propiedades");
  const label = page.getByText(/^\d+ propiedad/);
  await expect(label).toBeVisible();
  const all = total(await label.textContent());
  expect(all).toBeGreaterThan(1);

  const aside = page.locator("aside");
  await aside.getByRole("radio", { name: "Venta", exact: true }).click();
  await expect(page).toHaveURL(/op=venta/);
  // La URL cambia antes de que se vuelva a pintar la lista: esperar al conteo nuevo.
  await expect.poll(async () => total(await label.textContent())).toBeLessThan(all);
  const sale = total(await label.textContent());

  await aside.getByLabel("Precio máximo").selectOption({ index: 1 });
  await expect(page).toHaveURL(/max=/);
  await expect.poll(async () => total(await label.textContent())).toBeLessThan(sale);
});

test("la ficha abre con el precio en RD$", async ({ page }) => {
  await page.goto("/propiedades");
  await page.locator('a[href^="/propiedades/"]').first().click();
  await expect(page).toHaveURL(/\/propiedades\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/RD\$\s?[\d,]+/).first()).toBeVisible();
});

test("el formulario de solicitud válido muestra «Gracias»", async ({ page }) => {
  await page.goto("/propiedades");
  await page.locator('a[href^="/propiedades/"]').first().click();
  const form = page.locator("form").filter({ has: page.getByLabel("Nombre completo") }).last();
  await form.getByLabel("Nombre completo").fill("Prueba Automática");
  await form.getByLabel("Teléfono").fill("809 555 0100");
  await form.getByLabel("Correo electrónico").fill("prueba@example.com");
  await form.getByLabel("Servicio de interés").selectOption({ index: 1 });
  // Antes de 3 s el servidor descarta el envío como si fuera un bot: se espera para probar el guardado real.
  await page.waitForTimeout(3200);
  await form.getByRole("button", { name: /enviar|solicitar/i }).click();
  await expect(page.getByText("Gracias, recibimos tu solicitud")).toBeVisible();
});

test("una URL inexistente da 404", async ({ page }) => {
  const res = await page.goto("/esta-pagina-no-existe");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading").first()).toBeVisible();
});

test("el sitio no infringe su política de seguridad (CSP)", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (m) => /Content Security Policy/i.test(m.text()) && violations.push(m.text()));
  await page.goto("/");
  await page.goto("/propiedades");
  await page.locator('a[href^="/propiedades/"]').first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(violations).toEqual([]);
});
