"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ShortsReel, type ReelVideo } from "@/components/ShortsReel";
import { fetchFeedJson } from "@/lib/feedApi";

function WatchPageContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const category = searchParams.get("category") || undefined;
  /** Vídeo com o qual a sessão do reel começou — a playlist não remonta ao trocar de Short no swipe. */
  const [playlistEntryId, setPlaylistEntryId] = useState(() => params.id);
  const [videos, setVideos] = useState<ReelVideo[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const loadedForRef = useRef<string>("");

  useEffect(() => {
    setPlaylistEntryId(params.id);
  }, [category]);

  useEffect(() => {
    const categoryKey = category ?? "";
    const sessionKey = `${playlistEntryId}|${categoryKey}`;
    if (loadedForRef.current === sessionKey) {
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);
    setError("");
    const query = category ? `?category=${encodeURIComponent(category)}` : "";

    const load = () => {
      fetchFeedJson<{
        error?: string;
        playlistVideos?: ReelVideo[];
      }>(`/api/videos/${playlistEntryId}${query}`)
        .then((data) => {
          if (cancelled) return;
          if (data.error) throw new Error(data.error);
          loadedForRef.current = sessionKey;
          setVideos(data.playlistVideos || []);
        })
        .catch((err: Error) => {
          if (!cancelled) setError(err.message);
        })
        .finally(() => {
          if (!cancelled) setReady(true);
        });
    };

    load();

    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        loadedForRef.current = "";
        load();
      }
    };
    window.addEventListener("pageshow", onPageShow);

    return () => {
      cancelled = true;
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [playlistEntryId, category]);

  const onActiveIdChange = useCallback(
    (id: string) => {
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      const path = `/assistir/${id}${query}`;
      if (typeof window === "undefined") return;
      const current = window.location.pathname + window.location.search;
      if (current !== path) {
        window.history.replaceState(window.history.state, "", path);
      }
    },
    [category],
  );

  if (error) {
    return (
      <div className="kid-card m-4 p-8">
        <h1 className="display text-3xl">Este Short não está no feed.</h1>
        <p className="mt-2 text-muted">{error}</p>
        <Link href="/" className="mt-4 inline-block font-bold underline">
          Voltar
        </Link>
      </div>
    );
  }

  if (!ready || videos.length === 0) {
    return (
      <div className="shorts-reel-wrap">
        <p className="shorts-reel-loading">Abrindo os Shorts…</p>
      </div>
    );
  }

  return (
    <ShortsReel
      videos={videos}
      initialId={playlistEntryId}
      onActiveIdChange={onActiveIdChange}
    />
  );
}

export default function WatchPage() {
  return (
    <Suspense
      fallback={
        <div className="shorts-reel-wrap">
          <p className="shorts-reel-loading">Abrindo os Shorts…</p>
        </div>
      }
    >
      <WatchPageContent />
    </Suspense>
  );
}