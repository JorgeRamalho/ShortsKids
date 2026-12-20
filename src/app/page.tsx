"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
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
      .then((res) => {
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
      <section className="kid-card relative overflow-hidden p-6 sm:p-8">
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
            className="mt-6 inline-flex rounded-full bg-coral px-6 py-3 text-lg font-extrabold text-white"
          >
            Começar a assistir
          </Link>
        ) : null}
      </section>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-extrabold touch-manipulation ${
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
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} category={category} />
          ))}
        </section>
      )}
    </div>
  );
}