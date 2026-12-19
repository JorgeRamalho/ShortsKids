import { isParentSession } from "@/lib/auth";
import { analyzeAndStore } from "@/lib/pipeline";

export async function POST(request: Request) {
  if (!(await isParentSession())) {
    return Response.json({ error: "Área do responsável bloqueada." }, { status: 401 });
  }
  const body = (await request.json()) as { url?: string };
  if (!body.url) {
    return Response.json({ error: "Envie um link de Short." }, { status: 400 });
  }
  try {
    const video = await analyzeAndStore(body.url);
    return Response.json({ video });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Falha ao analisar o link." },
      { status: 400 },
    );
  }
}
