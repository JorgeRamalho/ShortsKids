import { getParentSessionAccountId } from "@/lib/auth";
import {
  listParentFavoriteVideoIds,
  mergeParentFavorites,
  toggleParentFavorite,
} from "@/lib/db/parent-favorites";

async function requireAccountId() {
  const accountId = await getParentSessionAccountId();
  if (!accountId) return null;
  return accountId;
}

export async function GET() {
  const accountId = await requireAccountId();
  if (!accountId) {
    return Response.json(
      { error: "Entre com a conta do responsável para sincronizar favoritos." },
      { status: 401 },
    );
  }

  const ids = await listParentFavoriteVideoIds(accountId);
  return Response.json({ ids, synced: true });
}

export async function POST(request: Request) {
  const accountId = await requireAccountId();
  if (!accountId) {
    return Response.json(
      { error: "Entre com a conta do responsável para sincronizar favoritos." },
      { status: 401 },
    );
  }

  const body = (await request.json()) as {
    videoId?: string;
    merge?: string[];
  };

  if (Array.isArray(body.merge)) {
    const ids = await mergeParentFavorites(accountId, body.merge);
    return Response.json({ ids, synced: true });
  }

  if (!body.videoId || typeof body.videoId !== "string") {
    return Response.json({ error: "Informe o vídeo a favoritar." }, { status: 400 });
  }

  const ids = await toggleParentFavorite(accountId, body.videoId);
  return Response.json({ ids, synced: true });
}