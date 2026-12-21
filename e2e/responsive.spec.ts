import { expect, test } from "@playwright/test";

// Sin scroll horizontal en móviles estrechos (280 px se revisó a mano: es el caso límite).
for (const width of [320, 360, 390, 430]) {
  test(`sin scroll horizontal a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const ruta of ["/", "/propiedades"]) {
      await page.goto(ruta);
      const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(sobra, `${ruta} a ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}
