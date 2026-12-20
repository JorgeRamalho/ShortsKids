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

function shuffleInPlace<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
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
export function mixShortsByChannel<T extends MixableVideo>(videos: T[], startId?: string): T[] {
  if (videos.length <= 1) return [...videos];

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
  for (const list of buckets.values()) shuffleInPlace(list);

  const counts = [...buckets.values()].map((list) => list.length);
  const minGap = minGapFor(counts, pool.length + (start ? 1 : 0));

  const mixed: T[] = start ? [start] : [];
  const pending = new Map(buckets);

  shuffleInPlace(pool);

  while (pending.size > 0) {
    const candidates = [...pending.entries()].filter(([, list]) => list.length > 0);
    const eligible = candidates.filter(([channel]) =>
      canPlaceChannel(channel, mixed, minGap, channelOf),
    );
    const pickFrom = eligible.length > 0 ? eligible : candidates;
    shuffleInPlace(pickFrom);

    const [channel, list] = pickFrom[0]!;
    mixed.push(list.shift()!);
    if (list.length === 0) pending.delete(channel);
  }

  return mixed;
}