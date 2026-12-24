import fs from "node:fs";
import path from "node:path";
import { expect, test, type APIRequestContext } from "@playwright/test";

async function firstFeedVideoId(request: APIRequestContext): Promise<string> {
  const res = await request.get("/api/feed");
  expect(res.ok()).toBeTruthy();
  const data = (await res.json()) as { videos?: Array<{ id: string }> };
  const id = data.videos?.[0]?.id;
  expect(id, "Feed precisa de ao menos um vídeo para captura do reel").toBeTruthy();
  return id!;
}

const ROOT = path.resolve(__dirname, "..");
const SCREEN_DIR = path.join(ROOT, "docs", "assets", "screenshots");
const MANIFEST_PATH = path.join(ROOT, "docs", ".doc-manifest.json");

const DOC_ROUTES = [
  { path: "/", name: "inicio", title: "Início (feed)" },
  { path: "/explorar", name: "explorar", title: "Explorar por tema" },
  { path: "/curtidos", name: "curtidos", title: "Curtidos" },
  { path: "/guardados", name: "guardados", title: "Guardados" },
  { path: "/como-funciona", name: "como-funciona", title: "Como funciona" },
  { path: "/privacidade", name: "privacidade", title: "Privacidade" },
  { path: "/pais", name: "pais-portal", title: "Área do responsável (portal)" },
] as const;

/**
 * Documentação viva — cada test.step equivale a um passo no relatório Playwright
 * e vira evidência em docs/capturas.md + docs/index.html.
 */
test.describe("Documentação do projeto (capturas)", () => {
  test("rotas principais com screenshots", async ({ page, request }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome", "Capturas só em desktop");

    fs.mkdirSync(SCREEN_DIR, { recursive: true });
    const manifest = {
      capturedAt: new Date().toISOString(),
      baseURL: testInfo.project.use.baseURL,
      routes: [] as {
        path: string;
        name: string;
        title: string;
        screenshot: string;
      }[],
    };

    for (const route of DOC_ROUTES) {
      await test.step(`Navegar ${route.path}`, async () => {
        await page.goto(route.path);
        await expect(page.locator("#main-content")).toBeVisible({ timeout: 15_000 });

        const fileName = `${route.name}.png`;
        const absolute = path.join(SCREEN_DIR, fileName);
        await page.screenshot({ path: absolute, fullPage: true });

        manifest.routes.push({
          ...route,
          screenshot: `docs/assets/screenshots/${fileName}`,
        });
      });
    }

    await test.step("Navegar /assistir/:id (reel)", async () => {
      const videoId = await firstFeedVideoId(request);
      const pathAssistir = `/assistir/${videoId}`;
      await page.goto(pathAssistir);
      await expect(page.getByTestId("shorts-reel-shell")).toBeVisible({ timeout: 15_000 });

      const fileName = "assistir-reel.png";
      const absolute = path.join(SCREEN_DIR, fileName);
      await page.screenshot({ path: absolute, fullPage: true });

      manifest.routes.push({
        path: pathAssistir,
        name: "assistir-reel",
        title: "Assistir (reel vertical)",
        screenshot: `docs/assets/screenshots/${fileName}`,
      });
    });

    await test.step("Registrar manifesto", async () => {
      fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), "utf8");
    });
  });
});