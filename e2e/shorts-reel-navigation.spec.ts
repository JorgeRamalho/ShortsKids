import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

type ReelState = {
  index: number;
  activeId: string | null;
  slideIds: string[];
  scrollTop: number;
};

async function readReelState(page: Page): Promise<ReelState> {
  return page.evaluate(() => {
    const scroller = document.querySelector(".shorts-reel");
    const slides = [...document.querySelectorAll(".shorts-reel-slide")];
    const index = slides.findIndex((el) => el.getAttribute("aria-current") === "true");
    return {
      index,
      activeId: slides[index]?.getAttribute("data-video-id") ?? null,
      slideIds: slides.map((el) => el.getAttribute("data-video-id") ?? ""),
      scrollTop: scroller?.scrollTop ?? 0,
    };
  });
}

async function pickReelEntry(
  request: APIRequestContext,
  opts?: { minStartIndex?: number; minVideosAhead?: number },
): Promise<{
  videoId: string;
  startIndex: number;
  playlistIds: string[];
}> {
  const minStartIndex = opts?.minStartIndex ?? 1;
  const minVideosAhead = opts?.minVideosAhead ?? 1;
  const feedRes = await request.get("/api/feed");
  expect(feedRes.ok()).toBeTruthy();
  const feed = (await feedRes.json()) as { videos?: Array<{ id: string }> };
  const candidates = feed.videos ?? [];
  expect(candidates.length, "Feed precisa de vídeos para o teste do reel").toBeGreaterThan(0);

  let fallback: { videoId: string; startIndex: number; playlistIds: string[] } | undefined;

  for (const item of candidates.slice(0, 12)) {
    const res = await request.get(`/api/videos/${item.id}`);
    if (!res.ok()) continue;
    const data = (await res.json()) as { playlistVideos?: Array<{ id: string }> };
    const playlistIds = (data.playlistVideos ?? []).map((v) => v.id);
    const startIndex = playlistIds.indexOf(item.id);
    if (startIndex < 0 || playlistIds.length < 2) continue;
    const entry = { videoId: item.id, startIndex, playlistIds };
    const ahead = playlistIds.length - startIndex - 1;
    if (startIndex >= minStartIndex && ahead >= minVideosAhead) return entry;
    if (startIndex >= 1 && ahead >= minVideosAhead) fallback ??= entry;
    else if (!fallback && ahead >= minVideosAhead) fallback = entry;
  }

  expect(fallback, "Nenhum Short com playlist válida na API").toBeTruthy();
  return fallback!;
}

async function openReel(page: Page, videoId: string) {
  await page.goto(`/assistir/${videoId}`);
  const shell = page.getByTestId("shorts-reel-shell");
  await expect(shell).toBeVisible({ timeout: 20_000 });
  await shell.click({ position: { x: 40, y: 120 } });
}

test.describe("Reel /assistir — navegação vertical", () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== "desktop-chrome", "Gestos de roda e teclado estáveis em desktop");
  });

  test("playlist alinhada ao feed e Short anterior acima do atual", async ({ page, request }) => {
    const { videoId, startIndex, playlistIds } = await pickReelEntry(request);
    await openReel(page, videoId);

    const state = await readReelState(page);
    expect(state.slideIds.length).toBeGreaterThan(1);
    expect(state.index).toBe(startIndex);
    expect(state.activeId).toBe(videoId);
    expect(state.activeId).toBe(playlistIds[startIndex]);

    if (startIndex > 0) {
      expect(state.slideIds[startIndex - 1]).toBe(playlistIds[startIndex - 1]);
    }
  });

  test("seta para baixo e para cima troca o Short ativo", async ({ page, request }) => {
    const { videoId, startIndex, playlistIds } = await pickReelEntry(request);
    await openReel(page, videoId);

    const before = await readReelState(page);
    await page.keyboard.press("ArrowDown");
    await expect
      .poll(async () => (await readReelState(page)).index, { timeout: 10_000 })
      .toBe(startIndex + 1);

    const afterDown = await readReelState(page);
    expect(afterDown.activeId).toBe(playlistIds[startIndex + 1]);
    expect(afterDown.scrollTop).toBeGreaterThan(before.scrollTop);
    await expect(page).toHaveURL(new RegExp(`/assistir/${playlistIds[startIndex + 1]}$`));

    await page.keyboard.press("ArrowUp");
    await expect
      .poll(async () => (await readReelState(page)).index, { timeout: 10_000 })
      .toBe(startIndex);

    const afterUp = await readReelState(page);
    expect(afterUp.activeId).toBe(videoId);
    await expect(page).toHaveURL(new RegExp(`/assistir/${videoId}$`));
  });

  test("roda para baixo e para cima como no YouTube Shorts", async ({ page, request }) => {
    const { videoId, startIndex, playlistIds } = await pickReelEntry(request);
    await openReel(page, videoId);

    const reel = page.locator(".shorts-reel");
    await expect(reel).toBeVisible();
    const box = await reel.boundingBox();
    expect(box).toBeTruthy();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);

    await page.mouse.wheel(0, 600);
    await expect
      .poll(async () => (await readReelState(page)).index, { timeout: 10_000 })
      .toBe(startIndex + 1);
    expect((await readReelState(page)).activeId).toBe(playlistIds[startIndex + 1]);

    await page.mouse.wheel(0, -600);
    await expect
      .poll(async () => (await readReelState(page)).index, { timeout: 10_000 })
      .toBe(startIndex);
    expect((await readReelState(page)).activeId).toBe(videoId);
  });

  test("pode subir vários Shorts após descer na mesma sessão", async ({ page, request }) => {
    const { videoId, startIndex, playlistIds } = await pickReelEntry(request, {
      minStartIndex: 1,
      minVideosAhead: 3,
    });
    await openReel(page, videoId);

    const stepsDown = Math.min(3, playlistIds.length - startIndex - 1);
    expect(stepsDown, "Playlist curta demais para subir/descer várias vezes").toBeGreaterThanOrEqual(
      2,
    );

    const shell = page.getByTestId("shorts-reel-shell");
    for (let i = 0; i < stepsDown; i += 1) {
      await shell.click({ position: { x: 40, y: 120 } });
      await page.keyboard.press("ArrowDown");
      await expect
        .poll(async () => (await readReelState(page)).index, { timeout: 10_000 })
        .toBe(startIndex + i + 1);
      await page.waitForTimeout(200);
    }

    for (let i = 0; i < stepsDown; i += 1) {
      await shell.click({ position: { x: 40, y: 120 } });
      await page.keyboard.press("ArrowUp");
      await expect
        .poll(async () => (await readReelState(page)).index, { timeout: 10_000 })
        .toBe(startIndex + stepsDown - i - 1);
      await page.waitForTimeout(200);
    }

    const end = await readReelState(page);
    expect(end.index).toBe(startIndex);
    expect(end.activeId).toBe(videoId);
  });
});