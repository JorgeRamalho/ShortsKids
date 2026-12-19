const KEY = "shortskids_watch";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export function readWatchSeconds(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "{}") as { date?: string; seconds?: number };
    return raw.date === today() ? raw.seconds || 0 : 0;
  } catch {
    return 0;
  }
}

export function addWatchSeconds(amount: number): number {
  const seconds = readWatchSeconds() + amount;
  localStorage.setItem(KEY, JSON.stringify({ date: today(), seconds }));
  return seconds;
}
