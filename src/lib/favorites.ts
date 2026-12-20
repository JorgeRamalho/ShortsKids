const KEY = "shortskids_favorites";

export function readLocalFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as string[];
  } catch {
    return [];
  }
}

function writeLocalFavorites(ids: string[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(ids));
}

/** @deprecated Prefer `readLocalFavorites` ou `loadFavorites`. */
export function readFavorites(): string[] {
  return readLocalFavorites();
}

export function toggleLocalFavorite(id: string): string[] {
  const current = readLocalFavorites();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  writeLocalFavorites(next);
  return next;
}

/** @deprecated Prefer `toggleFavoriteAsync`. */
export function toggleFavorite(id: string): string[] {
  return toggleLocalFavorite(id);
}

type ParentSession = {
  account?: { email: string };
};

async function fetchParentSession(): Promise<ParentSession> {
  const res = await fetch("/api/parent");
  if (!res.ok) return {};
  return (await res.json()) as ParentSession;
}

function clearLocalFavorites() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
}

/**
 * Carrega favoritos: na conta do responsável usa o servidor; sem conta, só localStorage.
 * Favoritos locais são fundidos na conta na primeira sincronização.
 */
export async function loadFavorites(): Promise<{ ids: string[]; synced: boolean }> {
  const session = await fetchParentSession();
  if (!session.account) {
    return { ids: readLocalFavorites(), synced: false };
  }

  const local = readLocalFavorites();
  if (local.length > 0) {
    const mergeRes = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ merge: local }),
    });
    if (mergeRes.ok) {
      clearLocalFavorites();
      const data = (await mergeRes.json()) as { ids?: string[] };
      return { ids: data.ids ?? [], synced: true };
    }
  }

  const res = await fetch("/api/favorites");
  if (!res.ok) {
    return { ids: readLocalFavorites(), synced: false };
  }
  const data = (await res.json()) as { ids?: string[] };
  return { ids: data.ids ?? [], synced: true };
}

export async function toggleFavoriteAsync(id: string): Promise<{ ids: string[]; synced: boolean }> {
  const session = await fetchParentSession();
  if (!session.account) {
    return { ids: toggleLocalFavorite(id), synced: false };
  }

  const local = readLocalFavorites();
  if (local.length > 0) {
    const mergeRes = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ merge: local }),
    });
    if (mergeRes.ok) clearLocalFavorites();
  }

  const res = await fetch("/api/favorites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoId: id }),
  });

  if (!res.ok) {
    return { ids: toggleLocalFavorite(id), synced: false };
  }

  const data = (await res.json()) as { ids?: string[] };
  return { ids: data.ids ?? [], synced: true };
}