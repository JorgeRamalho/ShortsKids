import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import seedRaw from "@/data/seed-raw.json";
import { classifyVideo } from "./classifier";
import { hashPin } from "./auth";
import type { AppSettings, StoreData, VideoRecord } from "./types";
import type { DiscoveredVideo } from "./youtube";

const DATA_DIR = path.join(process.cwd(), "data");
const DEFAULT_STORE_PATH = path.join(DATA_DIR, "store.default.json");

function writableStorePath() {
  if (process.env.VERCEL) {
    return path.join("/tmp", "shortskids-store.json");
  }
  return path.join(DATA_DIR, "store.json");
}

let STORE_PATH = writableStorePath();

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

export async function createDefaultStore(): Promise<StoreData> {
  const pin = hashPin("2468");
  return {
    pinSalt: pin.salt,
    pinHash: pin.hash,
    pinIsDefault: true,
    settings: DEFAULT_SETTINGS,
    videos: seedVideos(),
  };
}

async function readJsonFile(filePath: string): Promise<StoreData | null> {
  try {
    const raw = await readFile(filePath, "utf8");
    return JSON.parse(raw) as StoreData;
  } catch {
    return null;
  }
}

export async function readStore(): Promise<StoreData> {
  STORE_PATH = writableStorePath();

  const layered = [
    STORE_PATH,
    path.join(DATA_DIR, "store.json"),
    DEFAULT_STORE_PATH,
  ];
  for (const filePath of layered) {
    const data = await readJsonFile(filePath);
    if (data) return data;
  }

  const created = await createDefaultStore();
  try {
    await writeStore(created);
  } catch {
    // Sem disco gravável (ex.: cold start na Vercel): serve o seed em memória.
  }
  return created;
}

export async function writeStore(data: StoreData) {
  STORE_PATH = writableStorePath();
  writeQueue = writeQueue.then(async () => {
    const dir = path.dirname(STORE_PATH);
    await mkdir(dir, { recursive: true });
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
