"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ShortsReel, type ReelVideo } from "@/components/ShortsReel";

function WatchPageContent() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const category = searchParams.get("category") || undefined;
  const [videos, setVideos] = useState<ReelVideo[]>([]);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const videosRef = useRef<ReelVideo[]>([]);
  const playlistCategoryRef = useRef<string>("");

  videosRef.current = videos;

  useEffect(() => {
    const categoryKey = category ?? "";
    const list = videosRef.current;
    const alreadyHave =
      list.length > 0 &&
      list.some((item) => item.id === params.id) &&
      playlistCategoryRef.current === categoryKey;
    if (alreadyHave) {
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);
  setError("");
    const query = category ? `?category=${encodeURIComponent(category)}` : "";
    fetch(`/api/videos/${params.id}${query}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Short indisponível");
        if (cancelled) return;
        playlistCategoryRef.current = categoryKey;
        setVideos(data.playlistVideos || []);
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [params.id, category]);

  const onActiveIdChange = useCallback(
    (id: string) => {
      if (id === params.id) return;
      const query = category ? `?category=${encodeURIComponent(category)}` : "";
      router.replace(`/assistir/${id}${query}`, { scroll: false });
    },
    [router, params.id, category],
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
    <ShortsReel videos={videos} initialId={params.id} onActiveIdChange={onActiveIdChange} />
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