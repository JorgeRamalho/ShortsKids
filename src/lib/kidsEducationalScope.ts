import { CHANNEL_BY_ID } from "./channels";
import type { DiscoveredVideo } from "./youtube";

/** Só varremos Shorts publicados nestes canais (infantil + educativo/lúdico/didático). */
export function isAllowlistedKidsChannel(channelId: string): boolean {
  return Boolean(channelId?.trim() && CHANNEL_BY_ID.has(channelId.trim()));
}

export function isStrictShort(video: Pick<DiscoveredVideo, "isShort" | "durationSec">): boolean {
  if (!video.isShort) return false;
  if (typeof video.durationSec === "number" && video.durationSec > 180) return false;
  return true;
}

/** Descarta na varredura o que não é Short ou não veio de um canal da lista infantil. */
export function passesKidsShortDiscoveryGate(video: DiscoveredVideo): boolean {
  if (!isStrictShort(video)) return false;
  if (!isAllowlistedKidsChannel(video.channelId)) return false;
  return true;
}