type MixableVideo = {
  id: string;
  channel: string;
  channelId?: string;
};

function channelKey(video: MixableVideo) {
  const id = video.channelId?.trim();
  if (id) return id;
  return video.channel.trim().toLowerCase() || video.id;
}

function hashSeed(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mixSeedForVideos(videos: MixableVideo[], scope = "") {
  const ids = [...videos].map((item) => item.id).sort().join(",");
  return hashSeed(`${scope}|${ids}`);
}

function shuffleInPlace<T>(items: T[], random: () => number = Math.random) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
}

function minGapFor(counts: number[], total: number) {
  if (total <= 1) return 1;
  const busiest = Math.max(...counts, 1);
  return Math.max(2, Math.ceil(total / busiest));
}

function canPlaceChannel(
  channel: string,
  sequence: MixableVideo[],
  minGap: number,
  channelOf: (video: MixableVideo) => string,
) {
  if (sequence.length === 0) return true;
  const start = Math.max(0, sequence.length - minGap + 1);
  for (let i = start; i < sequence.length; i += 1) {
    if (channelOf(sequence[i]!) === channel) return false;
  }
  return true;
}

/**
 * Mistura shorts para o feed e o reel: mescla canais e mantém o máximo de distância
 * entre vídeos do mesmo canal (vizinhos imediatos evitados quando há alternativas).
 */
export function mixShortsByChannel<T extends MixableVideo>(
  videos: T[],
  startId?: string,
  seed?: number,
): T[] {
  if (videos.length <= 1) return [...videos];

  const random = createRng(seed ?? mixSeedForVideos(videos));
  const channelOf = channelKey;
  const start = startId ? videos.find((item) => item.id === startId) : undefined;
  let pool = start ? videos.filter((item) => item.id !== start.id) : [...videos];

  const buckets = new Map<string, T[]>();
  for (const video of pool) {
    const key = channelOf(video);
    const list = buckets.get(key);
    if (list) list.push(video);
    else buckets.set(key, [video]);
  }
  for (const list of buckets.values()) shuffleInPlace(list, random);

  const counts = [...buckets.values()].map((list) => list.length);
  const minGap = minGapFor(counts, pool.length + (start ? 1 : 0));

  const mixed: T[] = start ? [start] : [];
  const pending = new Map(buckets);

  shuffleInPlace(pool, random);

  while (pending.size > 0) {
    const candidates = [...pending.entries()].filter(([, list]) => list.length > 0);
    const eligible = candidates.filter(([channel]) =>
      canPlaceChannel(channel, mixed, minGap, channelOf),
    );
    const pickFrom = eligible.length > 0 ? eligible : candidates;
    shuffleInPlace(pickFrom, random);

    const [channel, list] = pickFrom[0]!;
    mixed.push(list.shift()!);
    if (list.length === 0) pending.delete(channel);
  }

  return mixed;
}