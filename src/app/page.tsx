"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { CATEGORY_LABELS } from "@/lib/classifier";
import { fetchFeedJson } from "@/lib/feedApi";
import { mixShortsByChannel } from "@/lib/reelMix";
import type { CategoryId } from "@/lib/types";

const CATEGORIES: Array<CategoryId | "todos"> = [
  "todos",
  "numeros",
  "letras",
  "ciencias",
  "natureza",
  "musica",
  "emocoes",
  "arte",
  "rotina",
];

export default function HomePage() {
  const [videos, setVideos] = useState<FeedVideo[]>([]);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const query = category === "todos" ? "" : `?category=${category}`;

    const load = () => {
      setLoading(true);
      fetchFeedJson<{ videos?: FeedVideo[] }>(`/api/feed${query}`)
        .then((data) => {
          if (cancelled) return;
          setVideos(mixShortsByChannel(data.videos || []));
        })
        .catch(() => {
          if (!cancelled) setVideos([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) load();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [category]);

  const featured = useMemo(() => videos[0], [videos]);

  return (
    <div className="space-y-8">
      <section
        data-testid="home-hero"
        className="kid-card relative overflow-hidden p-6 sm:p-8"
      >
        <div className="blob -left-8 -top-10 h-32 w-32 bg-sun" />
        <div className="blob -right-6 bottom-0 h-28 w-28 bg-mint" />
        <p className="text-sm font-extrabold uppercase tracking-wide text-coral">Feed protegido</p>
        <h1 className="display mt-2 max-w-2xl text-4xl leading-tight sm:text-5xl">
          Aqui só entram Shorts que passaram pela curadoria.
        </h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">
          A criança não navega no YouTube aberto. Cada vídeo foi olhado pelo canal, pelo tema e pelos
          sinais de risco. Colorido ou engraçado, sozinho, não basta.
        </p>
        {featured ? (
          <Link
            href={`/assistir/${featured.id}${
              category !== "todos" ? `?category=${encodeURIComponent(category)}` : ""
            }`}
            className="btn-primary mt-6 text-lg"
          >
            Começar a assistir
          </Link>
        ) : null}
      </section>

      <div
        className="chip-row"
        role="group"
        aria-label="Filtrar por categoria"
      >
        {CATEGORIES.map((item) => {
          const label = item === "todos" ? "Todos" : CATEGORY_LABELS[item];
          return (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className="chip"
              aria-pressed={category === item}
            >
              {label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <p className="text-muted" role="status" aria-live="polite">
          Preparando os Shorts...
        </p>
      ) : videos.length === 0 ? (
        <div className="kid-card p-8">
          <h2 className="display text-2xl">Nenhum Short aprovado nesta categoria.</h2>
          <p className="mt-2 text-muted">Peça a um responsável para revisar a fila de curadoria.</p>
        </div>
      ) : (
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} category={category} />
          ))}
        </section>
      )}
    </div>
  );
}