const KEY = "shortskids_favorites";

export function readFavorites(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as string[];
  } catch {
    return [];
  }
}

export function toggleFavorite(id: string): string[] {
  const current = readFavorites();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}
