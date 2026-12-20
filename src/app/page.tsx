"use client";

import { useEffect, useState } from "react";
import { VideoCard, type FeedVideo } from "@/components/VideoCard";
import { fetchFeedJson } from "@/lib/feedApi";
import { mixShortsByChannel } from "@/lib/reelMix";

export default function HomePage() {
  const [videos, setVideos] = useState<FeedVideo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      setLoading(true);
      fetchFeedJson<{ videos?: FeedVideo[] }>("/api/feed")
        .then((data) => {
          if (cancelled) return;
          setVideos(mixShortsByChannel(data.videos || []));
        })
        .catch(() => {
          if (!cancelled) setVideos([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) load();
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  return (
    <>
      {loading ? (
        <p className="text-muted" role="status" aria-live="polite">
          Preparando os Shorts...
        </p>
      ) : videos.length === 0 ? (
        <div className="kid-card p-8">
          <h2 className="display text-2xl">Nenhum Short aprovado no feed.</h2>
          <p className="mt-2 text-muted">Peça a um responsável para revisar a fila de curadoria.</p>
        </div>
      ) : (
        <section
          data-testid="home-feed"
          aria-label="Feed de Shorts"
          className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4"
        >
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </section>
      )}
    </>
  );
}