import { isParentSession } from "@/lib/auth";
import { readStore } from "@/lib/store";
import { TRUSTED_CHANNELS } from "@/lib/channels";

export async function GET() {
  const store = await readStore();
  const parent = await isParentSession();
  const approved = store.videos.filter((video) => video.decision === "approved").length;
  const review = store.videos.filter((video) => video.decision === "review").length;
  const rejected = store.videos.filter((video) => video.decision === "rejected").length;
  return Response.json({
    approved,
    review,
    rejected,
    total: store.videos.length,
    lastScan: store.lastScan || null,
    settings: store.settings,
    pinIsDefault: parent ? store.pinIsDefault : undefined,
    apiEnabled: Boolean(process.env.YOUTUBE_API_KEY),
    channels: TRUSTED_CHANNELS.length,
    parent,
  });
}
