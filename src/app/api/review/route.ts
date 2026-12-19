import { isParentSession } from "@/lib/auth";
import { setDecision } from "@/lib/pipeline";
import { readStore } from "@/lib/store";
import type { Decision } from "@/lib/types";

export async function GET() {
  if (!(await isParentSession())) {
    return Response.json({ error: "Área do responsável bloqueada." }, { status: 401 });
  }
  const store = await readStore();
  return Response.json({
    review: store.videos.filter((video) => video.decision === "review"),
    rejected: store.videos.filter((video) => video.decision === "rejected"),
    approved: store.videos.filter((video) => video.decision === "approved"),
  });
}

export async function POST(request: Request) {
  if (!(await isParentSession())) {
    return Response.json({ error: "Área do responsável bloqueada." }, { status: 401 });
  }
  const body = (await request.json()) as { id?: string; decision?: Decision };
  if (!body.id || !body.decision) {
    return Response.json({ error: "Informe o vídeo e a decisão." }, { status: 400 });
  }
  try {
    const video = await setDecision(body.id, body.decision);
    return Response.json({ video });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Falha ao salvar a decisão." },
      { status: 400 },
    );
  }
}
