import { getApprovedFeed } from "@/lib/pipeline";
import { publicVideo, readStore } from "@/lib/store";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const store = await readStore();
  const video = store.videos.find((item) => item.id === id);
  if (!video || video.decision !== "approved") {
    return Response.json({ error: "Short não disponível no feed infantil." }, { status: 404 });
  }
  const approved = await getApprovedFeed(category);
  const playlist = approved.map((item) => item.id);
  if (!playlist.includes(id)) {
    return Response.json({ error: "Short não disponível nesta lista." }, { status: 404 });
  }
  const playlistVideos = approved.map(publicVideo);
  return Response.json({ video, playlist, playlistVideos, settings: store.settings });
}