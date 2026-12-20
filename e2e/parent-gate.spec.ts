import { expect, test } from "@playwright/test";

test.describe("Área dos pais", () => {
  test("bloqueia painel sem PIN e abre com PIN padrão", async ({ page }) => {
    await page.goto("/pais");
    await expect(page.getByRole("heading", { name: /área do responsável/i })).toBeVisible();
    await page.getByLabel(/^pin$/i).fill("2468");
    await page.getByRole("button", { name: /entrar com pin/i }).click();
    await expect(page.getByRole("heading", { name: /painel do responsável/i })).toBeVisible({
      timeout: 10_000,
    });
  });
});