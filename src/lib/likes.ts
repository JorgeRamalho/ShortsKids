const KEY = "shortskids_likes";

export function readLikes(): string[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as string[];
  } catch {
    return [];
  }
}

export function toggleLike(id: string): string[] {
  const current = readLikes();
  const next = current.includes(id) ? current.filter((item) => item !== id) : [id, ...current];
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}