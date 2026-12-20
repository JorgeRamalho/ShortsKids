import { expect, test, type APIRequestContext } from "@playwright/test";

async function firstFeedVideoId(request: APIRequestContext): Promise<string> {
  const res = await request.get("/api/feed");
  expect(res.ok()).toBeTruthy();
  const data = (await res.json()) as { videos?: Array<{ id: string }> };
  const id = data.videos?.[0]?.id;
  expect(id, "Feed precisa de ao menos um vídeo para snapshot do reel").toBeTruthy();
  return id!;
}

test.describe("Regressão visual", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome", "Baselines em desktop fixo");
  });

  test("hero da home", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const hero = page.getByTestId("home-hero");
    await expect(hero.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 15_000 });

    await expect(hero).toHaveScreenshot("home-hero.png", {
      maxDiffPixelRatio: 0.03,
      mask: [
        hero.getByRole("link", { name: /começar a assistir/i }),
        page.locator(".blob"),
      ],
    });
  });

  test("shell do reel /assistir", async ({ page, request }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 390, height: 844 });
    const videoId = await firstFeedVideoId(request);
    await page.goto(`/assistir/${videoId}`);

    const shell = page.getByTestId("shorts-reel-shell");
    await expect(shell).toBeVisible({ timeout: 15_000 });
    await expect(shell.getByRole("link", { name: /voltar ao início/i })).toBeVisible();

    await expect(shell).toHaveScreenshot("shorts-reel-shell-mobile.png", {
      maxDiffPixelRatio: 0.04,
      mask: [
        page.locator("iframe"),
        page.locator(".shorts-reel-poster"),
        page.locator(".shorts-reel-caption"),
      ],
    });
  });

  test("estado vazio de favoritos", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/guardados");
    const empty = page.getByTestId("guardados-empty");
    await expect(empty).toBeVisible();
    await expect(empty).toHaveScreenshot("guardados-empty.png", {
      maxDiffPixelRatio: 0.02,
    });
  });
});