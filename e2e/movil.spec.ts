import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("la portada no desborda en horizontal y el menú móvil abre y cierra", async ({ page }) => {
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.getByRole("button", { name: "Abrir menú" }).click();
  await expect(page.getByRole("navigation", { name: "Menú móvil" })).toBeVisible();
  await page.getByRole("button", { name: "Cerrar menú" }).click();
  await expect(page.getByRole("navigation", { name: "Menú móvil" })).toBeHidden();
});
