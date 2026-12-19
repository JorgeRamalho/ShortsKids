"use client";

import { useEffect, useState } from "react";
import { FeedMosaic } from "@/components/FeedMosaic";
import { NavIcon } from "@/components/NavIcon";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { readLikes } from "@/lib/likes";

export default function LikedPage() {
  const [videos, setVideos] = useState<FeedVideo[]>([]);

  useEffect(() => {
    const ids = readLikes();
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
        <NavIcon id="heart" active className="h-9 w-9 text-coral" />
        Curtidos
      </h1>
      <p className="text-muted">Os curtidos ficam só neste aparelho, como uma lista de vídeos que a criança mais gostou.</p>
      {videos.length === 0 ? (
        <div className="kid-card flex flex-col items-center gap-3 p-8 text-center">
          <NavIcon id="heart" className="h-10 w-10 text-muted" />
          <p>Nenhum Short curtido ainda. Toque no coração ao assistir um vídeo.</p>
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