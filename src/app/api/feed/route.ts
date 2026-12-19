import { getApprovedFeed } from "@/lib/pipeline";
import { publicVideo } from "@/lib/store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") || undefined;
  const videos = await getApprovedFeed(category);
  return Response.json({ videos: videos.map(publicVideo) });
}
