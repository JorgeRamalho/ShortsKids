import { runScan } from "./pipeline";
import { readStore } from "./store";
import type { ScanLog } from "./types";

const HOUR_MS = 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

function envPositiveNumber(name: string, fallback: number) {
  const raw = process.env[name]?.trim();
  if (!raw) return fallback;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

/** Intervalo mínimo entre varreduras disparadas pelo cron (padrão: 6 h). */
export const CRON_SCAN_MIN_INTERVAL_MS =
  envPositiveNumber("SHORTSKIDS_CRON_SCAN_HOURS", 6) * HOUR_MS;

/** Intervalo mínimo entre varreduras ao abrir o feed (padrão: 30 min). */
export const FEED_SCAN_MIN_INTERVAL_MS =
  envPositiveNumber("SHORTSKIDS_FEED_SCAN_MINUTES", 30) * MINUTE_MS;

let scanInFlight: Promise<ScanLog | null> | null = null;

async function elapsedSinceLastScanMs(): Promise<number> {
  const store = await readStore();
  if (!store.lastScan?.at) return Number.POSITIVE_INFINITY;
  return Date.now() - new Date(store.lastScan.at).getTime();
}

/**
 * Busca Shorts nos canais confiáveis se já passou `minIntervalMs` desde a última varredura.
 * Várias chamadas simultâneas compartilham a mesma execução.
 */
export async function runScheduledScanIfDue(
  minIntervalMs: number,
  options?: { force?: boolean },
): Promise<ScanLog | null> {
  if (!options?.force) {
    const elapsed = await elapsedSinceLastScanMs();
    if (elapsed < minIntervalMs) return null;
  }

  if (scanInFlight) return scanInFlight;

  scanInFlight = runScan()
    .then((log) => log)
    .catch((error) => {
      console.error("[ShortsKids] varredura automática falhou:", error);
      return null;
    })
    .finally(() => {
      scanInFlight = null;
    });

  return scanInFlight;
}

export function queueFeedScan() {
  void runScheduledScanIfDue(FEED_SCAN_MIN_INTERVAL_MS);
}