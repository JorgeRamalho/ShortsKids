import { and, desc, eq, inArray } from "drizzle-orm";
import { ensureUserDatabase, getDb } from "./index";
import { parentFavoriteVideos } from "./schema";

export async function listParentFavoriteVideoIds(parentAccountId: string): Promise<string[]> {
  await ensureUserDatabase();
  const db = getDb();
  const rows = await db
    .select({ videoId: parentFavoriteVideos.videoId })
    .from(parentFavoriteVideos)
    .where(eq(parentFavoriteVideos.parentAccountId, parentAccountId))
    .orderBy(desc(parentFavoriteVideos.createdAt));
  return rows.map((row) => row.videoId);
}

export async function toggleParentFavorite(
  parentAccountId: string,
  videoId: string,
): Promise<string[]> {
  await ensureUserDatabase();
  const db = getDb();
  const id = videoId.trim();
  if (!id) return listParentFavoriteVideoIds(parentAccountId);

  const existing = await db
    .select({ videoId: parentFavoriteVideos.videoId })
    .from(parentFavoriteVideos)
    .where(
      and(
        eq(parentFavoriteVideos.parentAccountId, parentAccountId),
        eq(parentFavoriteVideos.videoId, id),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    await db
      .delete(parentFavoriteVideos)
      .where(
        and(
          eq(parentFavoriteVideos.parentAccountId, parentAccountId),
          eq(parentFavoriteVideos.videoId, id),
        ),
      );
  } else {
    await db.insert(parentFavoriteVideos).values({
      parentAccountId,
      videoId: id,
      createdAt: new Date().toISOString(),
    });
  }

  return listParentFavoriteVideoIds(parentAccountId);
}

export async function mergeParentFavorites(
  parentAccountId: string,
  videoIds: string[],
): Promise<string[]> {
  await ensureUserDatabase();
  const db = getDb();
  const unique = [...new Set(videoIds.map((id) => id.trim()).filter(Boolean))];
  if (unique.length === 0) return listParentFavoriteVideoIds(parentAccountId);

  const now = new Date().toISOString();
  const existing = await db
    .select({ videoId: parentFavoriteVideos.videoId })
    .from(parentFavoriteVideos)
    .where(
      and(
        eq(parentFavoriteVideos.parentAccountId, parentAccountId),
        inArray(parentFavoriteVideos.videoId, unique),
      ),
    );
  const have = new Set(existing.map((row) => row.videoId));
  const toInsert = unique.filter((id) => !have.has(id)).map((videoId) => ({
    parentAccountId,
    videoId,
    createdAt: now,
  }));

  if (toInsert.length > 0) {
    await db.insert(parentFavoriteVideos).values(toInsert);
  }

  return listParentFavoriteVideoIds(parentAccountId);
}