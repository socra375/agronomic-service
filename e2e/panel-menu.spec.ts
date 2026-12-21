import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { admin } from "./env";

async function login(page: Page, to = "/admin") {
  await page.goto(to);
  await page.locator("#field-email").fill(admin.email);
  await page.locator("#field-password").fill(admin.password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page.locator("#field-password")).toBeHidden();
}

// Más ancho que 1440 px: ahí Payload deja el menú lateral abierto.
const wide = { width: 1600, height: 900 };

test("sin sesión /admin/editor lleva a entrar y vuelve al editor", async ({ page }) => {
  await page.goto("/admin/editor");
  await expect(page.locator("#field-password")).toBeVisible();
  await expect(page).toHaveURL(/login/);
  await page.locator("#field-email").fill(admin.email);
  await page.locator("#field-password").fill(admin.password);
  await page.getByRole("button", { name: "Iniciar sesión" }).click();
  await expect(page).toHaveURL(/\/admin\/editor$/);
  await expect(page.getByRole("heading", { name: "Editor de página", level: 1 })).toBeVisible();
});

test("el menú tiene cada enlace y lleva a su sitio", async ({ page }) => {
  await page.setViewportSize(wide);
  await login(page);
  const nav = page.getByRole("navigation", { name: "Menú principal" });
  const links: [string, string][] = [
    ["Inicio", "/admin"],
    ["Editor de página", "/admin/editor"],
    ["Propiedades", "/admin/collections/properties"],
    ["Servicios", "/admin/collections/services"],
    ["Galería", "/admin/collections/gallery"],
    ["Zonas", "/admin/collections/zones"],
    ["Solicitudes", "/admin/collections/leads"],
    ["Archivos", "/admin/collections/media"],
    ["Configuración", "/admin/globals/business"],
  ];
  for (const [name, href] of links) {
    await expect(nav.getByRole("link", { name: new RegExp(`^${name}`) }).first()).toHaveAttribute("href", href);
  }
  await nav.getByRole("link", { name: /^Editor de página/ }).click();
  await expect(page).toHaveURL(/\/admin\/editor$/);
  await nav.getByRole("link", { name: /^Zonas/ }).click();
  await expect(page).toHaveURL(/\/admin\/collections\/zones(\?.*)?$/);
  // Subenlaces de Configuración y «Ver el sitio» en otra pestaña.
  await nav.getByRole("link", { name: /^Configuración/ }).click();
  await expect(nav.getByRole("link", { name: "Logo y ajustes" })).toHaveAttribute("href", "/admin/globals/settings");
  await expect(nav.getByRole("link", { name: "Usuarios" })).toHaveAttribute("href", "/admin/collections/users");
  await expect(nav.getByRole("link", { name: /Ver el sitio/ })).toHaveAttribute("target", "_blank");
});

test("el Inicio muestra el resumen, las solicitudes y los accesos rápidos", async ({ page }) => {
  await login(page);
  await expect(page.getByRole("heading", { level: 1, name: /^Hola/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Propiedades publicadas/ })).toHaveAttribute("href", /collections\/properties/);
  await expect(page.getByRole("heading", { name: "Accesos rápidos" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Editar textos de la página" })).toHaveAttribute("href", "/admin/editor");
  await expect(page.getByRole("link", { name: /^Ver el sitio/ }).first()).toHaveAttribute("target", "_blank");
});

test("el Editor de página muestra las secciones, el aviso y lleva al formulario", async ({ page }) => {
  await login(page, "/admin/editor");
  await expect(page.getByRole("heading", { name: "Editor de página", level: 1 })).toBeVisible();
  await expect(page.getByText("Esta sección no tiene borrador.")).toBeVisible();
  await expect(page.getByRole("link", { name: /Ver en el sitio/ })).toHaveAttribute("target", "_blank");
  for (const s of ["Inicio (portada)", "Servicios", "Asesoría", "Quiénes somos", "Llamada a la acción", "Solicitud de servicio"]) {
    await expect(page.getByRole("heading", { name: s, level: 3 })).toBeVisible();
  }
  for (const s of ["Diapositivas del inicio", "Información del negocio", "Logo y ajustes"]) {
    await expect(page.getByRole("heading", { name: s, level: 3 })).toBeVisible();
  }
  await page.getByRole("link", { name: /^Editar Quiénes somos/ }).click();
  await expect(page).toHaveURL(/\/admin\/globals\/page-content#field-about$/);
  await expect(page.locator("#field-about__title")).toBeVisible();
  // El mismo aviso arriba del formulario, y confirmación antes de guardar.
  await expect(page.getByText("Esta sección no tiene borrador.")).toBeVisible();
  await page.locator("#field-about__intro").fill("Texto de prueba");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByRole("dialog").getByText("¿Guardar y publicar ahora?")).toBeVisible();
  await page.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("las listas tienen tarjetas y se puede pasar a la tabla", async ({ page }) => {
  await login(page);
  await page.goto("/admin/collections/properties");
  const cards = page.getByRole("list", { name: "Tarjetas" });
  await expect(cards).toBeVisible();
  await expect(cards.getByRole("link", { name: /^Editar / }).first()).toHaveAttribute("href", /\/admin\/collections\/properties\/\d+/);
  await expect(page.locator("table").first()).toBeHidden();
  await page.getByRole("button", { name: "Tabla" }).click();
  await expect(page.locator("table").first()).toBeVisible();
  await expect(cards).toBeHidden();
  await page.getByRole("button", { name: "Tarjetas" }).click();
  await expect(cards).toBeVisible();
  for (const slug of ["services", "gallery", "hero-slides", "zones"]) {
    await page.goto(`/admin/collections/${slug}`);
    await expect(page.getByRole("list", { name: "Tarjetas" }).getByRole("link", { name: /^Editar / }).first()).toBeVisible();
  }
});

test("Solicitudes: insignia de estado, Llamar y WhatsApp en la lista y la ficha", async ({ page, request }) => {
  // Crea una solicitud como lo haría el sitio (el límite de 3 s del anti-bot se salta con elapsedMs).
  const res = await request.post("/api/solicitudes", {
    data: { name: "Cliente Insignia", phone: "809 555 0123", email: "insignia@example.com", service: "Asesoría", message: "Hola", elapsedMs: 5000 },
    headers: { "x-real-ip": "203.0.113.77" },
  });
  expect(res.ok()).toBe(true);

  await login(page);
  await page.goto("/admin/collections/leads");
  const row = page.getByRole("row").filter({ hasText: "Cliente Insignia" });
  await expect(row.locator(".ag-badge--nueva")).toHaveText("Nueva");
  await expect(row.getByText(/^hace/)).toBeVisible();
  await expect(row.getByRole("link", { name: /^Llamar/ })).toHaveAttribute("href", "tel:8095550123");
  await expect(row.getByRole("link", { name: /^WhatsApp/ })).toHaveAttribute("href", "https://wa.me/18095550123");

  await row.getByRole("link", { name: "Cliente Insignia" }).first().click();
  const bar = page.locator(".ag-leadbar");
  await expect(bar.locator(".ag-badge--nueva")).toBeVisible();
  await expect(bar.getByRole("link", { name: /^Llamar/ })).toHaveAttribute("href", "tel:8095550123");
  await expect(bar.getByRole("link", { name: /^WhatsApp/ })).toHaveAttribute("href", "https://wa.me/18095550123");

  await page.locator("#field-status").click();
  await page.getByRole("option", { name: "Atendida", exact: true }).click();
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.locator(".ag-leadbar .ag-badge--atendida")).toBeVisible();
  await page.goto("/admin/collections/leads");
  await expect(page.getByRole("row").filter({ hasText: "Cliente Insignia" }).locator(".ag-badge--atendida")).toHaveText("Atendida");
});

// axe en el panel, a 390 y 1440 px. Solo se falla con violaciones graves o críticas.
for (const width of [390, 1440]) {
  test(`accesibilidad del panel a ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await login(page);
    for (const path of ["/admin", "/admin/editor", "/admin/collections/properties", "/admin/collections/leads"]) {
      await page.goto(path);
      await expect(page.locator("main, .template-default__wrap").first()).toBeVisible();
      await page.waitForTimeout(800);
      // Se excluyen dos piezas de Payload que no se pueden cambiar desde aquí: el selector de las migas de pan (.step-nav, react-select sin etiqueta)
      // y las casillas de selección de las tablas (sin etiqueta).
      const { violations } = await new AxeBuilder({ page }).exclude(".step-nav").exclude(".table .checkbox-input").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      const graves = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      const resumen = graves.map((v) => `${path} ${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`);
      expect(resumen, resumen.join("\n")).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${path} desborda en horizontal`).toBeLessThanOrEqual(0);
    }
  });
}
