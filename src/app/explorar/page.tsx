"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { CATEGORY_LABELS } from "@/lib/classifier";
import { fetchFeedJson } from "@/lib/feedApi";
import { mixShortsByChannel } from "@/lib/reelMix";
import type { CategoryId } from "@/lib/types";

const BLOCKS: { id: CategoryId; color: string; blurb: string }[] = [
  { id: "numeros", color: "bg-sun", blurb: "Contar, comparar e brincar com quantidades." },
  { id: "letras", color: "bg-sky", blurb: "Sons, letras e primeiras leituras." },
  { id: "ciencias", color: "bg-grape", blurb: "Perguntas do mundo, com resposta clara." },
  { id: "natureza", color: "bg-leaf", blurb: "Bichos, plantas e cuidado com o planeta." },
  { id: "musica", color: "bg-coral", blurb: "Canções para cantar junto." },
  { id: "emocoes", color: "bg-mint", blurb: "Sentimentos, amizade e gentileza." },
  { id: "arte", color: "bg-sun", blurb: "Criar, montar e imaginar." },
  { id: "rotina", color: "bg-sky", blurb: "Hábitos do dia a dia com leveza." },
];

export default function ExplorePage() {
  const [active, setActive] = useState<CategoryId>("ciencias");
  const [videos, setVideos] = useState<FeedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetchFeedJson<{ videos?: FeedVideo[] }>(`/api/feed?category=${active}`)
      .then((data) => setVideos(mixShortsByChannel(data.videos || [])))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, [active]);

  return (
    <div className="space-y-6">
      <h1 className="display text-4xl">Explorar por tema</h1>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {BLOCKS.map((block) => (
          <button
            key={block.id}
            type="button"
            onClick={() => setActive(block.id)}
            aria-pressed={active === block.id}
            className={`kid-card min-h-[var(--touch-min)] p-4 text-left text-ink touch-manipulation ${
              active === block.id ? `${block.color} ring-4 ring-ink/15` : "bg-white"
            }`}
          >
            <p className="display text-2xl">{CATEGORY_LABELS[block.id]}</p>
            <p className="mt-1 text-sm opacity-80">{block.blurb}</p>
          </button>
        ))}
      </div>
      {loading ? (
        <p className="text-muted">Carregando este tema...</p>
      ) : videos.length === 0 ? (
        <p className="text-muted">Ainda não há Shorts aprovados neste tema.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} category={active} />
          ))}
        </div>
      )}
      <p className="text-sm text-muted">
        Quer entender os critérios?{" "}
        <Link href="/como-funciona" className="font-bold underline">
          Veja como a curadoria funciona
        </Link>
        .
      </p>
    </div>
  );
}