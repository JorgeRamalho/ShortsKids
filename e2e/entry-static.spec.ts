import path from "node:path";
import { expect, test } from "@playwright/test";

const entryHtml = path.resolve(__dirname, "..", "index.html");
const entryUrl = `file:///${entryHtml.replace(/\\/g, "/")}`;

test.describe("Página de entrada estática (index.html)", () => {
  test("estrutura, botão e script de health-check", async ({ page }) => {
    await page.goto(entryUrl);
    await expect(page.getByRole("link", { name: /abrir o app/i })).toBeVisible();
    await expect(page.locator("#status")).toContainText(/servidor|verificando/i);
    const href = await page.locator("#open-app").getAttribute("href");
    expect(href).toMatch(/localhost:3000/);
  });

  test("tokens visuais alinhados (altura mínima do CTA)", async ({ page }) => {
    await page.goto(entryUrl);
    const btn = page.locator("#open-app");
    const box = await btn.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(40);
  });
});