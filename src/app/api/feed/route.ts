import { getApprovedFeed } from "@/lib/pipeline";
import { mixSeedForVideos, mixShortsByChannel } from "@/lib/reelMix";
import {
  FEED_SCAN_MIN_INTERVAL_MS,
  runScheduledScanIfDue,
} from "@/lib/scanScheduler";
import { publicVideo } from "@/lib/store";
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET(request: Request) {
  await runScheduledScanIfDue(FEED_SCAN_MIN_INTERVAL_MS);

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const approved = await getApprovedFeed(category);
  const scope = category ?? "todos";
  const seed = mixSeedForVideos(approved, scope);
  const videos = mixShortsByChannel(approved, undefined, seed).map(publicVideo);
  return Response.json(
    { videos },
    {
      headers: {
        "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
        Pragma: "no-cache",
        Expires: "0",
      },
    },
  );
}
