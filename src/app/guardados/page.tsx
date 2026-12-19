"use client";

import { useEffect, useState } from "react";
import { FeedMosaic } from "@/components/FeedMosaic";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { StarIcon } from "@/components/StarIcon";
import { readFavorites } from "@/lib/favorites";

export default function SavedPage() {
  const [videos, setVideos] = useState<FeedVideo[]>([]);

  useEffect(() => {
    const ids = readFavorites();
    fetch("/api/feed")
      .then((res) => res.json())
      .then((data) => {
        const all = (data.videos || []) as FeedVideo[];
        setVideos(ids.map((id) => all.find((video) => video.id === id)).filter(Boolean) as FeedVideo[]);
      });
  }, []);

  return (
    <div className="space-y-6">
      <h1 className="display flex items-center gap-3 text-4xl">
        <StarIcon filled className="h-9 w-9 text-sun" />
        Favoritos
      </h1>
      <p className="text-muted">Os favoritos ficam só neste aparelho. Não pedimos nome nem e-mail da criança.</p>
      {videos.length === 0 ? (
        <div className="kid-card flex flex-col items-center gap-3 p-8 text-center">
          <StarIcon className="h-10 w-10 text-muted" />
          <p>Nenhum Short favorito ainda. Toque na estrela ao assistir um vídeo.</p>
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
