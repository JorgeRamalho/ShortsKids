"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FeedMosaic } from "@/components/FeedMosaic";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { CATEGORY_LABELS } from "@/lib/classifier";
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
    fetch(`/api/feed?category=${active}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("feed");
        return res.json();
      })
      .then((data) => setVideos(data.videos || []))
      .catch(() => setVideos([]))
      .finally(() => setLoading(false));
  }, [active]);

  return (
    <div className="space-y-6">
      <h1 className="display text-3xl sm:text-4xl">Explorar por tema</h1>
      <div className="chip-scroll -mx-4 flex gap-3 px-4 pb-1 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
        {BLOCKS.map((block) => (
          <button
            key={block.id}
            onClick={() => setActive(block.id)}
            className={`kid-card min-w-[72%] shrink-0 p-4 text-left text-ink sm:min-w-[280px] md:min-w-0 ${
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
        <FeedMosaic>
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </FeedMosaic>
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
