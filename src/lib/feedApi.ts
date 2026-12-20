/** Evita resposta GET em cache (navegador, proxy, túnel) ao buscar feed ou playlist. */
export function feedRequestUrl(path: string) {
  const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return path.includes("?") ? `${path}&_=${stamp}` : `${path}?_=${stamp}`;
}

const NO_CACHE_INIT: RequestInit = {
  cache: "no-store",
  headers: {
    Pragma: "no-cache",
    "Cache-Control": "no-cache",
  },
};

export async function fetchFeedJson<T>(path: string): Promise<T> {
  const response = await fetch(feedRequestUrl(path), NO_CACHE_INIT);
  if (!response.ok) {
    throw new Error(`feed:${response.status}`);
  }
  return (await response.json()) as T;
}