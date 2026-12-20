import { matchTrustedChannel } from "./channels";
import { isAllowlistedKidsChannel } from "./kidsEducationalScope";
import { analyzeUrl, discoverAllowlistedShorts } from "./youtube";
import { readStore, toRecord, updateStore } from "./store";
import type { Decision, ScanLog, VideoRecord } from "./types";

export async function runScan(): Promise<ScanLog> {
  const discovered = await discoverAllowlistedShorts();
  const store = await updateStore((current) => {
    const byId = new Map(current.videos.map((video) => [video.id, video]));
    for (const item of discovered.videos) {
      const previous = byId.get(item.id);
      byId.set(item.id, toRecord(item, previous ? previous.source : "scan", previous));
    }
    const videos = [...byId.values()].sort((a, b) => b.published.localeCompare(a.published));
    const lastScan: ScanLog = {
      at: new Date().toISOString(),
      mode: discovered.mode,
      discovered: discovered.videos.length,
      approved: videos.filter((video) => video.decision === "approved").length,
      review: videos.filter((video) => video.decision === "review").length,
      rejected: videos.filter((video) => video.decision === "rejected").length,
      errors: discovered.errors,
    };
    return { ...current, videos, lastScan };
  });
  return store.lastScan!;
}

export async function analyzeAndStore(url: string): Promise<VideoRecord> {
  const discovered = await analyzeUrl(url);
  if (discovered.channelId && !isAllowlistedKidsChannel(discovered.channelId)) {
    const byName = matchTrustedChannel(discovered.channel);
    if (byName) discovered.channelId = byName.id;
  }
  let saved: VideoRecord | undefined;
  await updateStore((current) => {
    const previous = current.videos.find((video) => video.id === discovered.id);
    if (previous) {
      discovered.channelId = discovered.channelId || previous.channelId;
      discovered.channel = discovered.channel || previous.channel;
      discovered.description = discovered.description || previous.description;
    }
    if (!discovered.channelId) {
      discovered.channelId = matchTrustedChannel(discovered.channel)?.id || "";
    }
    const record = toRecord(discovered, previous?.source || "manual", previous);
    if (!record.trustedChannel && record.decision === "approved") {
      record.decision = "review";
    }
    saved = record;
    const videos = [record, ...current.videos.filter((video) => video.id !== record.id)];
    return { ...current, videos };
  });
  return saved!;
}

export async function setDecision(id: string, decision: Decision) {
  let updated: VideoRecord | undefined;
  await updateStore((current) => {
    const videos = current.videos.map((video) => {
      if (video.id !== id) return video;
      updated = {
        ...video,
        decision,
        reviewedByParent: true,
        reasons: [...video.reasons, `Responsável marcou como ${decision}.`],
        updatedAt: new Date().toISOString(),
      };
      return updated;
    });
    return { ...current, videos };
  });
  if (!updated) throw new Error("Vídeo não encontrado.");
  return updated;
}

export async function getApprovedFeed(category?: string) {
  const store = await readStore();
  return store.videos.filter((video) => {
    if (video.decision !== "approved") return false;
    if (category && category !== "todos" && !video.categoryIds.includes(category as never)) {
      return false;
    }
    return true;
  });
}
