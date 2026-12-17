import { expect, test } from "@playwright/test";

// Sin sesión, nada del panel ni de la API privada es accesible.
test("sin sesión /admin lleva al inicio de sesión", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.locator("#field-password")).toBeVisible();
  await expect(page).not.toHaveTitle(/Panel de Control/);
});

test("la API rechaza escrituras y lecturas privadas sin sesión", async ({ request }) => {
  expect((await request.post("/api/cms/properties", { data: { title: "x" } })).status()).toBe(403);
  expect((await request.get("/api/cms/leads")).status()).toBe(403);
  expect((await request.get("/api/preview?path=/")).status()).toBe(401);
});
