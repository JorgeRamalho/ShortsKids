import {
  CRON_SCAN_MIN_INTERVAL_MS,
  runScheduledScanIfDue,
} from "@/lib/scanScheduler";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) {
    return process.env.NODE_ENV === "development";
  }
  const header = request.headers.get("authorization");
  return header === `Bearer ${secret}`;
}

/** Cron (ex.: Vercel): sincroniza Shorts dos canais confiáveis em intervalo longo. */
export async function GET(request: Request) {
  if (!authorized(request)) {
    return Response.json({ error: "Não autorizado." }, { status: 401 });
  }

  const result = await runScheduledScanIfDue(CRON_SCAN_MIN_INTERVAL_MS);
  if (!result) {
    return Response.json({
      skipped: true,
      reason: "Varredura recente; aguardando intervalo do cron.",
    });
  }

  return Response.json({ ok: true, result });
}