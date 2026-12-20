"use client";

import { useEffect, useState } from "react";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { CATEGORY_LABELS } from "@/lib/classifier";
import { fetchFeedJson } from "@/lib/feedApi";
import { mixShortsByChannel } from "@/lib/reelMix";
import type { CategoryId } from "@/lib/types";

const THEMES: CategoryId[] = [
  "numeros",
  "letras",
  "ciencias",
  "natureza",
  "musica",
  "emocoes",
  "arte",
  "rotina",
];

type Filter = CategoryId | "all";

export default function ExplorePage() {
  const [active, setActive] = useState<Filter>("all");
  const [videos, setVideos] = useState<FeedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = active === "all" ? "/api/feed" : `/api/feed?category=${active}`;
    fetchFeedJson<{ videos?: FeedVideo[] }>(url)
      .then((data) => setVideos(mixShortsByChannel(data.videos || [])))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, [active]);

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Mais Shorts</h1>
      <nav
        className="flex flex-wrap gap-2"
        aria-label="Filtrar Shorts por tema"
      >
        <button
          type="button"
          onClick={() => setActive("all")}
          aria-pressed={active === "all"}
          className={`min-h-[var(--touch-min)] touch-manipulation rounded-full px-4 py-2 text-sm font-extrabold ${
            active === "all" ? "bg-ink text-white" : "bg-white text-ink"
          }`}
        >
          Todos
        </button>
        {THEMES.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setActive(id)}
            aria-pressed={active === id}
            className={`min-h-[var(--touch-min)] touch-manipulation rounded-full px-4 py-2 text-sm font-extrabold ${
              active === id ? "bg-sun text-ink ring-2 ring-ink/10" : "bg-white text-ink"
            }`}
          >
            {CATEGORY_LABELS[id]}
          </button>
        ))}
      </nav>

      {loading ? (
        <p className="text-muted" role="status" aria-live="polite">
          Carregando…
        </p>
      ) : videos.length === 0 ? (
        <p className="text-muted" role="status">
          Nenhum Short neste tema.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {videos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              category={active === "all" ? undefined : active}
            />
          ))}
        </div>
      )}
    </div>
  );
}