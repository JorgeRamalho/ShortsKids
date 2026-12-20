import { shortsPlaylistId, TRUSTED_CHANNELS } from "./channels";
import { passesKidsShortDiscoveryGate } from "./kidsEducationalScope";

export interface DiscoveredVideo {
  id: string;
  title: string;
  description: string;
  channel: string;
  channelId: string;
  published: string;
  thumbnail: string;
  isShort: boolean;
  durationSec?: number;
  madeForKids?: boolean | null;
}

const UA = "ShortsKids/1.0 (educational curation prototype)";

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

export function extractVideoId(input: string): string | null {
  const raw = input.trim();
  if (/^[\w-]{11}$/.test(raw)) return raw;
  try {
    const url = new URL(raw);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.split("/").filter(Boolean)[0] || null;
    }
    if (url.searchParams.get("v")) return url.searchParams.get("v");
    const parts = url.pathname.split("/").filter(Boolean);
    const marker = parts.findIndex((part) => part === "shorts" || part === "embed");
    if (marker >= 0) return parts[marker + 1] || null;
  } catch {
    return null;
  }
  return null;
}

export function parseIsoDuration(iso?: string): number | undefined {
  if (!iso) return undefined;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return undefined;
  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  return hours * 3600 + minutes * 60 + seconds;
}

export async function fetchOEmbed(videoId: string) {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    `https://www.youtube.com/shorts/${videoId}`,
  )}&format=json`;
  const response = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!response.ok) {
    throw new Error(`oEmbed recusou o vídeo ${videoId} (${response.status}).`);
  }
  return (await response.json()) as {
    title: string;
    author_name: string;
    author_url: string;
    thumbnail_url: string;
  };
}

function parseRss(xml: string): DiscoveredVideo[] {
  const entries = xml.split("<entry>").slice(1);
  const videos: DiscoveredVideo[] = [];
  for (const entry of entries) {
    const id = (entry.match(/<yt:videoId>([^<]+)/) || [])[1];
    if (!id) continue;
    const title = decodeXml(
      (entry.match(/<media:title>([^<]*)/) || entry.match(/<title>([^<]*)/) || [])[1] || "",
    );
    const link =
      (entry.match(/href="(https:\/\/www\.youtube\.com\/[^"]+)"/) || [])[1] || "";
    const channel = decodeXml((entry.match(/<name>([^<]+)/) || [])[1] || "");
    const channelId = (entry.match(/<yt:channelId>([^<]+)/) || [])[1] || "";
    const published = (entry.match(/<published>([^<]+)/) || [])[1] || "";
    const description = decodeXml(
      ((entry.match(/<media:description>([\s\S]*?)<\/media:description>/) || [])[1] || ""),
    );
    const thumb =
      (entry.match(/<media:thumbnail url="([^"]+)"/) || [])[1] ||
      `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
    videos.push({
      id,
      title,
      description,
      channel,
      channelId,
      published,
      thumbnail: thumb,
      isShort: link.includes("/shorts/"),
    });
  }
  return videos;
}

export async function fetchChannelShortsRss(channelId: string): Promise<DiscoveredVideo[]> {
  const playlistId = shortsPlaylistId(channelId);
  const url = `https://www.youtube.com/feeds/videos.xml?playlist_id=${playlistId}`;
  const response = await fetch(url, { headers: { "User-Agent": UA }, cache: "no-store" });
  if (!response.ok) {
    throw new Error(`RSS de Shorts indisponível para ${channelId} (${response.status}).`);
  }
  const xml = await response.text();
  return parseRss(xml).filter((video) => video.isShort);
}

async function youtubeApi<T>(path: string, params: Record<string, string>): Promise<T> {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("YOUTUBE_API_KEY ausente");
  const search = new URLSearchParams({ ...params, key });
  const response = await fetch(`https://www.googleapis.com/youtube/v3/${path}?${search}`, {
    cache: "no-store",
  });
  const data = (await response.json()) as T & { error?: { message?: string } };
  if (!response.ok) {
    throw new Error(data.error?.message || `YouTube API falhou em ${path}`);
  }
  return data;
}

export async function enrichWithApi(videos: DiscoveredVideo[]): Promise<DiscoveredVideo[]> {
  if (!process.env.YOUTUBE_API_KEY || videos.length === 0) return videos;
  const chunks: DiscoveredVideo[][] = [];
  for (let i = 0; i < videos.length; i += 50) chunks.push(videos.slice(i, i + 50));
  const enriched: DiscoveredVideo[] = [];
  for (const chunk of chunks) {
    const data = await youtubeApi<{
      items?: Array<{
        id: string;
        snippet?: { title?: string; description?: string; channelTitle?: string };
        contentDetails?: { duration?: string };
        status?: { madeForKids?: boolean };
      }>;
    }>("videos", {
      part: "snippet,contentDetails,status",
      id: chunk.map((item) => item.id).join(","),
      maxResults: "50",
    });
    const byId = new Map((data.items || []).map((item) => [item.id, item]));
    for (const video of chunk) {
      const extra = byId.get(video.id);
      enriched.push({
        ...video,
        title: extra?.snippet?.title || video.title,
        description: extra?.snippet?.description || video.description,
        channel: extra?.snippet?.channelTitle || video.channel,
        durationSec: parseIsoDuration(extra?.contentDetails?.duration),
        madeForKids: extra?.status?.madeForKids ?? null,
      });
    }
  }
  return enriched;
}

export async function fetchChannelShortsApi(channelId: string): Promise<DiscoveredVideo[]> {
  const playlistId = shortsPlaylistId(channelId);
  const data = await youtubeApi<{
    items?: Array<{
      snippet?: {
        title?: string;
        description?: string;
        channelTitle?: string;
        channelId?: string;
        publishedAt?: string;
        resourceId?: { videoId?: string };
        thumbnails?: { high?: { url?: string }; medium?: { url?: string } };
      };
    }>;
  }>("playlistItems", {
    part: "snippet",
    playlistId,
    maxResults: "25",
  });

  const videos: DiscoveredVideo[] = [];
  for (const item of data.items || []) {
    const id = item.snippet?.resourceId?.videoId;
    if (!id) continue;
    videos.push({
      id,
      title: item.snippet?.title || "",
      description: item.snippet?.description || "",
      channel: item.snippet?.channelTitle || "",
      channelId: item.snippet?.channelId || channelId,
      published: item.snippet?.publishedAt || "",
      thumbnail:
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.medium?.url ||
        `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      isShort: true,
    });
  }

  return enrichWithApi(videos);
}

export async function discoverAllowlistedShorts(): Promise<{
  mode: "rss" | "api";
  videos: DiscoveredVideo[];
  errors: string[];
}> {
  const useApi = Boolean(process.env.YOUTUBE_API_KEY);
  const errors: string[] = [];
  const videos: DiscoveredVideo[] = [];

  for (const channel of TRUSTED_CHANNELS) {
    try {
      const found = useApi
        ? await fetchChannelShortsApi(channel.id)
        : await fetchChannelShortsRss(channel.id);
      videos.push(...found);
    } catch (error) {
      errors.push(
        `${channel.name}: ${error instanceof Error ? error.message : "falha desconhecida"}`,
      );
    }
  }

  const unique = new Map(videos.map((video) => [video.id, video]));
  const merged = [...unique.values()];
  const enriched = useApi ? merged : await enrichWithApi(merged);
  const scoped = enriched.filter(passesKidsShortDiscoveryGate);
  const skipped = enriched.length - scoped.length;
  if (skipped > 0) {
    errors.push(
      `${skipped} item(ns) ignorado(s): fora da lista de canais infantis ou não são Shorts curtos.`,
    );
  }
  return {
    mode: useApi ? "api" : "rss",
    videos: scoped,
    errors,
  };
}

export async function analyzeUrl(raw: string): Promise<DiscoveredVideo> {
  const id = extractVideoId(raw);
  if (!id) throw new Error("Não reconheci um link de YouTube Shorts.");
  const oembed = await fetchOEmbed(id);
  let discovered: DiscoveredVideo = {
    id,
    title: oembed.title,
    description: "",
    channel: oembed.author_name,
    channelId: "",
    published: new Date().toISOString(),
    thumbnail: oembed.thumbnail_url || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
    isShort: raw.includes("/shorts/") || true,
  };

  if (process.env.YOUTUBE_API_KEY) {
    const [enriched] = await enrichWithApi([discovered]);
    discovered = enriched;
    const data = await youtubeApi<{
      items?: Array<{ snippet?: { channelId?: string; description?: string } }>;
    }>("videos", { part: "snippet,contentDetails,status", id });
    discovered.channelId = data.items?.[0]?.snippet?.channelId || "";
    discovered.description = data.items?.[0]?.snippet?.description || discovered.description;
  }

  return discovered;
}
