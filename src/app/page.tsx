"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FeedMosaic } from "@/components/FeedMosaic";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { CATEGORY_LABELS } from "@/lib/classifier";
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
    const query = category === "todos" ? "" : `?category=${category}`;
    setLoading(true);
    fetch(`/api/feed${query}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("feed");
        return res.json();
      })
      .then((data) => setVideos(data.videos || []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, [category]);

  const featured = useMemo(() => videos[0], [videos]);

  return (
    <div className="space-y-8">
      <section className="kid-card relative overflow-hidden p-5 sm:p-8 max-md:rounded-2xl">
        <div className="blob -left-8 -top-10 h-32 w-32 bg-sun max-md:hidden" />
        <div className="blob -right-6 bottom-0 h-28 w-28 bg-mint max-md:hidden" />
        <p className="text-xs font-extrabold uppercase tracking-wide text-coral sm:text-sm">Feed protegido</p>
        <h1 className="display mt-2 max-w-2xl text-2xl leading-tight sm:text-5xl md:text-4xl">
          Aqui só entram Shorts que passaram pela curadoria.
        </h1>
        <p className="mt-2 max-w-2xl text-base text-muted max-md:line-clamp-2 sm:mt-3 sm:text-lg md:line-clamp-none">
          A criança não navega no YouTube aberto. Cada vídeo foi olhado pelo canal, pelo tema e pelos
          sinais de risco. Colorido ou engraçado, sozinho, não basta.
        </p>
        {featured ? (
          <Link
            href={`/assistir/${featured.id}`}
            className="mt-4 inline-flex rounded-full bg-coral px-5 py-2.5 text-base font-extrabold text-white sm:mt-6 sm:px-6 sm:py-3 sm:text-lg"
          >
            Começar a assistir
          </Link>
        ) : null}
      </section>

      <div className="chip-scroll -mx-4 flex gap-2 px-4 pb-2 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            onClick={() => setCategory(item)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold ${
              category === item ? "bg-ink text-white" : "bg-white"
            }`}
          >
            {item === "todos" ? "Todos" : CATEGORY_LABELS[item]}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-muted">Preparando os Shorts...</p>
      ) : videos.length === 0 ? (
        <div className="kid-card p-8">
          <h2 className="display text-2xl">Nenhum Short aprovado nesta categoria.</h2>
          <p className="mt-2 text-muted">Peça a um responsável para revisar a fila de curadoria.</p>
        </div>
      ) : (
        <FeedMosaic>
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </FeedMosaic>
      )}
    </div>
  );
}
