import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import seedRaw from "@/data/seed-raw.json";
import { classifyVideo } from "./classifier";
import { hashPin } from "./auth";
import type { AppSettings, StoreData, VideoRecord } from "./types";
import type { DiscoveredVideo } from "./youtube";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "store.json");

const DEFAULT_SETTINGS: AppSettings = {
  dailyLimitMin: 20,
  autoApproveTrusted: true,
  language: "all",
  maxAge: "9-12",
};

let writeQueue: Promise<void> = Promise.resolve();

function thumbnailFor(id: string, fallback?: string) {
  return fallback || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export function toRecord(
  video: DiscoveredVideo,
  source: VideoRecord["source"],
  previous?: VideoRecord,
): VideoRecord {
  const classified = classifyVideo(video);
  const keepParentDecision = Boolean(previous?.reviewedByParent);
  return {
    id: video.id,
    title: video.title,
    description: video.description,
    channel: video.channel,
    channelId: video.channelId,
    published: video.published,
    thumbnail: thumbnailFor(video.id, video.thumbnail),
    isShort: video.isShort,
    durationSec: video.durationSec,
    madeForKids: video.madeForKids ?? null,
    categoryIds: classified.categoryIds,
    ageBand: classified.ageBand,
    decision: keepParentDecision ? previous!.decision : classified.decision,
    score: classified.score,
    reasons: keepParentDecision
      ? [...classified.reasons, "Decisão mantida pelo responsável."]
      : classified.reasons,
    exclusions: classified.exclusions,
    positives: classified.positives,
    trustedChannel: classified.trustedChannel,
    source: previous?.source || source,
    reviewedByParent: keepParentDecision,
    updatedAt: new Date().toISOString(),
  };
}

function seedVideos(): VideoRecord[] {
  return (seedRaw as Array<Partial<DiscoveredVideo> & { id: string; title: string }>).map((item) =>
    toRecord(
      {
        id: item.id,
        title: item.title,
        description: item.description || "",
        channel: item.channel || "",
        channelId: item.channelId || "",
        published: item.published || "",
        thumbnail: thumbnailFor(item.id, item.thumbnail),
        isShort: true,
      },
      "seed",
    ),
  );
}

async function createDefaultStore(): Promise<StoreData> {
  const pin = hashPin("2468");
  return {
    pinSalt: pin.salt,
    pinHash: pin.hash,
    pinIsDefault: true,
    settings: DEFAULT_SETTINGS,
    videos: seedVideos(),
  };
}

export async function readStore(): Promise<StoreData> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    return JSON.parse(raw) as StoreData;
  } catch {
    const created = await createDefaultStore();
    await writeStore(created);
    return created;
  }
}

export async function writeStore(data: StoreData) {
  writeQueue = writeQueue.then(async () => {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf8");
  });
  await writeQueue;
}

export async function updateStore(mutator: (store: StoreData) => StoreData | Promise<StoreData>) {
  const current = await readStore();
  const next = await mutator(current);
  await writeStore(next);
  return next;
}

export function publicVideo(video: VideoRecord) {
  return {
    id: video.id,
    title: video.title,
    channel: video.channel,
    thumbnail: video.thumbnail,
    categoryIds: video.categoryIds,
    ageBand: video.ageBand,
    positives: video.positives,
    published: video.published,
  };
}
