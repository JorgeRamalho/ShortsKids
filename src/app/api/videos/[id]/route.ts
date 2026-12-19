import { readStore } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const store = await readStore();
  const video = store.videos.find((item) => item.id === id);
  if (!video || video.decision !== "approved") {
    return Response.json({ error: "Short não disponível no feed infantil." }, { status: 404 });
  }
  const playlist = store.videos
    .filter((item) => item.decision === "approved")
    .map((item) => item.id);
  return Response.json({ video, playlist, settings: store.settings });
}
