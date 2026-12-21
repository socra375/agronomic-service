import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Reglas WCAG 2.1 A y AA. La prueba falla con violaciones graves (serious) o críticas (critical).
async function revisar(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  const resumen = graves.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
  expect(resumen, resumen.join("\n")).toEqual([]);
}

// Axe lee la opacidad calculada: con animaciones ligadas al scroll (.reveal) mediría un estado intermedio.
test.use({ reducedMotion: "reduce" });

test("portada", async ({ page }) => {
  await page.goto("/");
  await revisar(page);
});

test("catálogo de propiedades", async ({ page }) => {
  await page.goto("/propiedades");
  await revisar(page);
});

test("ficha de una propiedad", async ({ page }) => {
  await page.goto("/propiedades");
  await page.locator('a[href^="/propiedades/"]').first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Navegación del lado del cliente: el <title> se actualiza después del contenido.
  await expect(page).toHaveTitle(/\S/);
  await revisar(page);
});

test("página 404", async ({ page }) => {
  await page.goto("/esta-pagina-no-existe");
  await revisar(page);
});

test("formulario de solicitud con errores visibles", async ({ page }) => {
  await page.goto("/propiedades");
  await page.locator('a[href^="/propiedades/"]').first().click();
  const form = page.locator("form").filter({ has: page.getByLabel("Nombre completo") }).last();
  await form.getByRole("button", { name: /enviar|solicitar/i }).click();
  await expect(form.locator('[role="alert"], [aria-invalid="true"]').first()).toBeVisible();
  await revisar(page);
});
