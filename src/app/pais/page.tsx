"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CATEGORY_LABELS, EXCLUSION_LABELS } from "@/lib/classifier";
import type { Decision, VideoRecord } from "@/lib/types";

interface Stats {
  approved: number;
  review: number;
  rejected: number;
  total: number;
  lastScan: { at: string; mode: string; discovered: number; errors: string[] } | null;
  settings: { dailyLimitMin: number };
  pinIsDefault?: boolean;
  apiEnabled: boolean;
  parent: boolean;
}

export default function ParentPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [nextPin, setNextPin] = useState("");
  const [error, setError] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [review, setReview] = useState<VideoRecord[]>([]);
  const [rejected, setRejected] = useState<VideoRecord[]>([]);
  const [url, setUrl] = useState("");
  const [analyzed, setAnalyzed] = useState<VideoRecord | null>(null);
  const [lab, setLab] = useState<{ passed: number; total: number; cases: Array<{ label: string; expected: string; passed: boolean; result: { decision: string; score: number } }> } | null>(null);
  const [busy, setBusy] = useState("");
  const [limit, setLimit] = useState(20);

  async function refresh() {
    const statsRes = await fetch("/api/stats").then((res) => res.json());
    setStats(statsRes);
    setUnlocked(Boolean(statsRes.parent));
    setLimit(statsRes.settings?.dailyLimitMin || 20);
    if (statsRes.parent) {
      const reviewRes = await fetch("/api/review").then((res) => res.json());
      setReview(reviewRes.review || []);
      setRejected(reviewRes.rejected || []);
      const labRes = await fetch("/api/lab").then((res) => res.json());
      setLab(labRes);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function unlock() {
    setError("");
    const res = await fetch("/api/parent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin, nextPin: nextPin || undefined }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Não foi possível entrar.");
      return;
    }
    setPin("");
    setNextPin("");
    await refresh();
  }

  async function decide(id: string, decision: Decision) {
    await fetch("/api/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, decision }),
    });
    await refresh();
  }

  async function scan() {
    setBusy("Varrendo canais da lista de confiança...");
    await fetch("/api/scan", { method: "POST" });
    setBusy("");
    await refresh();
  }

  async function analyze() {
    setBusy("Analisando o link...");
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    const data = await res.json();
    setBusy("");
    if (!res.ok) {
      setError(data.error);
      return;
    }
    setAnalyzed(data.video);
    await refresh();
  }

  async function saveLimit() {
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dailyLimitMin: Number(limit) }),
    });
    await refresh();
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-md kid-card p-6">
        <h1 className="display text-3xl">Área do responsável</h1>
        <p className="mt-2 text-muted">
          Esta porta existe para a criança não mudar a curadoria. PIN inicial: <strong>2468</strong>.
          Troque depois do primeiro acesso.
        </p>
        <label className="field-label" htmlFor="parent-pin">
          PIN
        </label>
        <input
          id="parent-pin"
          name="parent-pin"
          value={pin}
          onChange={(event) => setPin(event.target.value)}
          inputMode="numeric"
          autoComplete="off"
          className="field-input mt-1"
        />
        <label className="field-label" htmlFor="parent-next-pin">
          Novo PIN (opcional)
        </label>
        <input
          id="parent-next-pin"
          name="parent-next-pin"
          value={nextPin}
          onChange={(event) => setNextPin(event.target.value)}
          inputMode="numeric"
          autoComplete="off"
          className="field-input mt-1"
        />
        {error ? (
          <p className="mt-3 font-bold text-coral" role="alert">
            {error}
          </p>
        ) : null}
        <button type="button" onClick={unlock} className="btn-primary mt-5 w-full">
          Entrar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="display text-4xl">Painel do responsável</h1>
          <p className="text-muted">A criança só vê o que estiver aprovado.</p>
        </div>
        <button
          className="rounded-full bg-white px-4 py-2 font-bold"
          onClick={async () => {
            await fetch("/api/parent", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "logout" }),
            });
            setUnlocked(false);
          }}
        >
          Sair
        </button>
      </div>

      {stats?.pinIsDefault ? (
        <div className="kid-card bg-sun/40 p-4 font-bold">
          O PIN ainda é o padrão 2468. Troque agora para proteger a área adulta.
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-4">
        {[
          ["Aprovados", stats?.approved],
          ["Para revisar", stats?.review],
          ["Recusados", stats?.rejected],
          ["No acervo", stats?.total],
        ].map(([label, value]) => (
          <div key={String(label)} className="kid-card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="display text-4xl">{value ?? "-"}</p>
          </div>
        ))}
      </section>

      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">Varredura</h2>
        <p className="text-muted">
          Varre só canais infantis especializados (educativo, lúdico, didático) e apenas Shorts — não o feed
          aberto do YouTube. Usa RSS público
          {stats?.apiEnabled ? " e enriquece com a YouTube Data API." : ". Sem chave da API, duração e Made for Kids ficam de fora."}{" "}
          Shorts de jogos, memes ou vlogs viram revisão ou recusa automática.
        </p>
        <button onClick={scan} className="rounded-full bg-mint px-5 py-3 font-extrabold">
          Varrer agora
        </button>
        {stats?.lastScan ? (
          <p className="text-sm text-muted">
            Última varredura: {new Date(stats.lastScan.at).toLocaleString("pt-BR")} · modo {stats.lastScan.mode} ·{" "}
            {stats.lastScan.discovered} Shorts lidos
          </p>
        ) : null}
        {busy ? <p className="font-bold">{busy}</p> : null}
      </section>

      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">Analisar um link</h2>
        <p className="text-muted">
          Cole um Short. O sistema lê o título pelo oEmbed oficial. Sem a API, um canal desconhecido vai para revisão.
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://www.youtube.com/shorts/..."
            className="flex-1 rounded-2xl border-2 border-black/10 px-4 py-3"
          />
          <button onClick={analyze} className="rounded-full bg-sky px-5 py-3 font-extrabold text-white">
            Analisar
          </button>
        </div>
        {analyzed ? <ReviewCard video={analyzed} onDecide={decide} /> : null}
      </section>

      <section className="space-y-3">
        <h2 className="display text-2xl">Fila de revisão</h2>
        {review.length === 0 ? <p className="text-muted">Nada pendente.</p> : null}
        {review.map((video) => (
          <ReviewCard key={video.id} video={video} onDecide={decide} />
        ))}
      </section>

      <section className="space-y-3">
        <h2 className="display text-2xl">Recusados pela triagem</h2>
        {rejected.slice(0, 8).map((video) => (
          <ReviewCard key={video.id} video={video} onDecide={decide} />
        ))}
      </section>

      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">Tempo de tela</h2>
        <div className="flex gap-2">
          <input
            type="number"
            min={5}
            max={120}
            value={limit}
            onChange={(event) => setLimit(Number(event.target.value))}
            className="w-28 rounded-2xl border-2 border-black/10 px-4 py-3"
          />
          <button onClick={saveLimit} className="rounded-full bg-ink px-5 py-3 font-extrabold text-white">
            Salvar minutos por dia
          </button>
        </div>
      </section>

      <section className="kid-card space-y-3 p-5">
        <h2 className="display text-2xl">Laboratório do classificador</h2>
        <p className="text-muted">
          Casos de teste com títulos inventados. Servem para mostrar que “infantil” e “Made for Kids” não aprovam sozinhos.
        </p>
        {lab ? (
          <>
            <p className="font-extrabold">
              {lab.passed}/{lab.total} casos no resultado esperado
            </p>
            <ul className="space-y-2 text-sm">
              {lab.cases.map((item) => (
                <li key={item.label} className="rounded-2xl bg-paper px-3 py-2">
                  {item.passed ? "OK" : "FALHOU"} · {item.label} → {item.result.decision} ({item.result.score})
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </section>

      <p className="text-sm text-muted">
        <Link href="/como-funciona" className="underline">
          Como a tecnologia decide
        </Link>{" "}
        ·{" "}
        <Link href="/privacidade" className="underline">
          Privacidade
        </Link>
      </p>
    </div>
  );
}

function ReviewCard({
  video,
  onDecide,
}: {
  video: VideoRecord;
  onDecide: (id: string, decision: Decision) => void;
}) {
  return (
    <article className="kid-card grid gap-4 p-4 md:grid-cols-[140px_1fr]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={video.thumbnail} alt="" className="aspect-[9/14] w-full rounded-2xl object-cover" />
      <div>
        <p className="text-xs font-extrabold uppercase text-coral">{video.decision}</p>
        <h3 className="text-lg font-extrabold">{video.title}</h3>
        <p className="text-sm text-muted">
          {video.channel} · nota {video.score}
        </p>
        <p className="mt-2 text-sm">
          {video.categoryIds.map((id) => CATEGORY_LABELS[id]).join(" · ") || "Sem tema claro"}
        </p>
        {video.exclusions.length ? (
          <p className="mt-1 text-sm text-coral">
            {video.exclusions.map((id) => EXCLUSION_LABELS[id]).join(" · ")}
          </p>
        ) : null}
        <ul className="mt-2 list-disc pl-5 text-sm text-muted">
          {video.reasons.slice(0, 3).map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded-full bg-leaf px-4 py-2 font-bold text-white" onClick={() => onDecide(video.id, "approved")}>
            Aprovar
          </button>
          <button className="rounded-full bg-sun px-4 py-2 font-bold" onClick={() => onDecide(video.id, "review")}>
            Manter em revisão
          </button>
          <button className="rounded-full bg-coral px-4 py-2 font-bold text-white" onClick={() => onDecide(video.id, "rejected")}>
            Recusar
          </button>
        </div>
      </div>
    </article>
  );
}
