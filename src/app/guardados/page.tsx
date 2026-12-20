"use client";

import { useEffect, useState } from "react";
import { NavIcon } from "@/components/NavIcon";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { loadFavorites } from "@/lib/favorites";

export default function SavedPage() {
  const [videos, setVideos] = useState<FeedVideo[]>([]);
  const [synced, setSynced] = useState(false);

  useEffect(() => {
    void loadFavorites().then(({ ids, synced: isSynced }) => {
      setSynced(isSynced);
      fetch("/api/feed")
        .then((res) => res.json())
        .then((data) => {
          const all = (data.videos || []) as FeedVideo[];
          setVideos(
            ids.map((id) => all.find((video) => video.id === id)).filter(Boolean) as FeedVideo[],
          );
        });
    });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="display flex items-center gap-3 text-4xl">
        <NavIcon id="star" active className="h-9 w-9 text-sun" />
        Favoritos
      </h1>
      <p className="text-muted">
        {synced
          ? "Estes favoritos estão na conta do responsável e acompanham o login em qualquer aparelho."
          : "Sem login do responsável, os favoritos ficam só neste aparelho. Não pedimos nome nem e-mail da criança."}
      </p>
      {videos.length === 0 ? (
        <div
          data-testid="guardados-empty"
          className="kid-card flex flex-col items-center gap-3 p-8 text-center"
        >
          <NavIcon id="star" className="h-10 w-10 text-muted" />
          <p>Nenhum Short guardado ainda. Toque na estrela ao assistir um vídeo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}