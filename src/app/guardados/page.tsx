"use client";

import { useEffect, useState } from "react";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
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
      <h1 className="display text-4xl">Guardados</h1>
      <p className="text-muted">Os favoritos ficam só neste aparelho. Não pedimos nome nem e-mail da criança.</p>
      {videos.length === 0 ? (
        <div className="kid-card p-8">Nenhum Short guardado ainda.</div>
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
