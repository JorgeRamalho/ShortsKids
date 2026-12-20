import { expect, test } from "@playwright/test";

test.describe("Shell UX — navegação e layout", () => {
  test("skip link e conteúdo principal acessível", async ({ page }) => {
    await page.goto("/");
    const skip = page.getByRole("link", { name: /ir para o conteúdo/i });
    await expect(skip).toBeAttached();
    await skip.focus();
    await expect(skip).toBeVisible();
    await expect(page.locator("#main-content")).toBeVisible();
  });

  test("menu inferior no mobile e roteamento", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "mobile-chrome", "Menu fixo só abaixo do breakpoint md");
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: /menu principal/i });
    await expect(nav).toBeVisible();
    await nav.getByRole("link", { name: /explorar/i }).click();
    await expect(page).toHaveURL(/\/explorar/);
    await expect(page.getByRole("heading", { name: /explorar por tema/i })).toBeVisible();
  });

  test("navegação superior em tablet e desktop", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile-chrome", "Header desktop a partir de md");
    await page.goto("/");
    await expect(page.getByRole("navigation", { name: /menu principal/i })).toHaveCount(0);
    await page.getByRole("link", { name: /explorar/i }).first().click();
    await expect(page).toHaveURL(/\/explorar/);
  });

  test("filtros de categoria com aria-pressed", async ({ page }) => {
    await page.goto("/");
    const todos = page.getByRole("button", { name: "Todos" });
    await expect(todos).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: /números/i }).click();
    await expect(page.getByRole("button", { name: /números/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(todos).toHaveAttribute("aria-pressed", "false");
  });

  test("cards de vídeo com nome acessível", async ({ page }) => {
    await page.goto("/");
    await page.waitForSelector("a[aria-label^='Assistir:']", { timeout: 15_000 });
    const card = page.locator("a[aria-label^='Assistir:']").first();
    await expect(card).toBeVisible();
    const label = await card.getAttribute("aria-label");
    expect(label).toMatch(/Assistir:.+canal/i);
  });
});