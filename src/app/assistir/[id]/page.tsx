"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CATEGORY_LABELS } from "@/lib/classifier";
import { readFavorites, toggleFavorite } from "@/lib/favorites";
import { readLikes, toggleLike } from "@/lib/likes";
import { NavIcon } from "@/components/NavIcon";
import type { CategoryId, VideoRecord } from "@/lib/types";
import { StarIcon } from "@/components/StarIcon";
import { addWatchSeconds, readWatchSeconds } from "@/lib/watch-time";

export default function WatchPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [video, setVideo] = useState<VideoRecord | null>(null);
  const [playlist, setPlaylist] = useState<string[]>([]);
  const [limitMin, setLimitMin] = useState(20);
  const [saved, setSaved] = useState(false);
  const [liked, setLiked] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/videos/${params.id}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Short indisponível");
        setVideo(data.video);
        setPlaylist(data.playlist || []);
        setLimitMin(data.settings?.dailyLimitMin || 20);
        setSaved(readFavorites().includes(params.id));
        setLiked(readLikes().includes(params.id));
      })
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  useEffect(() => {
    const tick = window.setInterval(() => {
      const seconds = addWatchSeconds(5);
      if (seconds >= limitMin * 60) setBlocked(true);
    }, 5000);
    if (readWatchSeconds() >= limitMin * 60) setBlocked(true);
    return () => window.clearInterval(tick);
  }, [limitMin]);

  const index = playlist.indexOf(params.id);
  const prev = index > 0 ? playlist[index - 1] : null;
  const next = index >= 0 && index < playlist.length - 1 ? playlist[index + 1] : playlist[0];

  const embed = useMemo(() => {
    if (!video) return "";
    return `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&playsinline=1&cc_load_policy=1&hl=pt`;
  }, [video]);

  if (error) {
    return (
      <div className="kid-card p-8">
        <h1 className="display text-3xl">Este Short não está no feed.</h1>
        <p className="mt-2 text-muted">{error}</p>
        <Link href="/" className="mt-4 inline-block font-bold underline">
          Voltar
        </Link>
      </div>
    );
  }

  if (!video) return <p>Abrindo o Short...</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,420px)_1fr]">
      <div className="kid-card overflow-hidden bg-black">
        {blocked ? (
          <div className="flex aspect-[9/16] items-center justify-center bg-ink p-8 text-center text-white">
            <div>
              <p className="display text-3xl">Tempo de hoje acabou</p>
              <p className="mt-2">O limite combinado com o responsável foi atingido.</p>
            </div>
          </div>
        ) : (
          <iframe
            className="aspect-[9/16] w-full"
            src={embed}
            title={video.title}
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
      <div className="space-y-4">
        <p className="text-sm font-extrabold uppercase tracking-wide text-coral">Short aprovado</p>
        <h1 className="display text-4xl leading-tight">{video.title}</h1>
        <p className="text-lg text-muted">{video.channel}</p>
        <div className="flex flex-wrap gap-2">
          {video.categoryIds.map((id: CategoryId) => (
            <span key={id} className="rounded-full bg-white px-3 py-1 text-sm font-bold">
              {CATEGORY_LABELS[id]}
            </span>
          ))}
        </div>
        <div className="kid-card p-4">
          <p className="font-extrabold">Por que este vídeo entrou</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted">
            {video.reasons.slice(0, 4).map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-extrabold transition ${
              liked ? "bg-coral text-white" : "bg-white text-ink ring-2 ring-coral/35"
            }`}
            aria-pressed={liked}
            aria-label={liked ? "Remover dos curtidos" : "Curtir este Short"}
            onClick={() => setLiked(toggleLike(video.id).includes(video.id))}
          >
            <NavIcon id="heart" active={liked} className="h-6 w-6" />
            {liked ? "Curtido" : "Curtir"}
          </button>
          <button
            type="button"
            className={`inline-flex items-center gap-2 rounded-full px-5 py-3 font-extrabold transition ${
              saved ? "bg-sun text-ink" : "bg-white text-ink ring-2 ring-sun/40"
            }`}
            aria-pressed={saved}
            aria-label={saved ? "Remover dos favoritos" : "Adicionar aos favoritos"}
            onClick={() => setSaved(toggleFavorite(video.id).includes(video.id))}
          >
            <StarIcon filled={saved} className="h-6 w-6" />
            {saved ? "Favorito" : "Favoritar"}
          </button>
          {prev ? (
            <button
              className="rounded-full bg-white px-5 py-3 font-extrabold"
              onClick={() => router.push(`/assistir/${prev}`)}
            >
              Anterior
            </button>
          ) : null}
          {next ? (
            <button
              className="rounded-full bg-ink px-5 py-3 font-extrabold text-white"
              onClick={() => router.push(`/assistir/${next}`)}
            >
              Próximo
            </button>
          ) : null}
        </div>
        <p className="text-sm text-muted">
          O player é o oficial do YouTube, em modo de privacidade reforçada. A lista de próximos
          vídeos é a nossa, não a recomendação aberta do YouTube.
        </p>
      </div>
    </div>
  );
}
