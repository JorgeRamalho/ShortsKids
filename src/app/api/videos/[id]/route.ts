import { getApprovedFeed } from "@/lib/pipeline";
import { mixSeedForVideos, mixShortsByChannel } from "@/lib/reelMix";
import {
  FEED_SCAN_MIN_INTERVAL_MS,
  runScheduledScanIfDue,
} from "@/lib/scanScheduler";
import { publicVideo, readStore } from "@/lib/store";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  await runScheduledScanIfDue(FEED_SCAN_MIN_INTERVAL_MS);

  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const store = await readStore();
  const video = store.videos.find((item) => item.id === id);
  if (!video || video.decision !== "approved") {
    return Response.json({ error: "Short não disponível no feed infantil." }, { status: 404 });
  }
  const approved = await getApprovedFeed(category);
  if (!approved.some((item) => item.id === id)) {
    return Response.json({ error: "Short não disponível nesta lista." }, { status: 404 });
  }
  const scope = category ?? "todos";
  const seed = mixSeedForVideos(approved, scope);
  const mixed = mixShortsByChannel(approved, undefined, seed);
  const playlist = mixed.map((item) => item.id);
  const playlistVideos = mixed.map(publicVideo);
  return Response.json(
    { video, playlist, playlistVideos, settings: store.settings },
    {
      headers: {
        "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
        Pragma: "no-cache",
        Expires: "0",
      },
    },
  );
}