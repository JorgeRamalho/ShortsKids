"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NavIcon } from "@/components/NavIcon";
import { onHomeIconClick } from "@/lib/navigateHome";
import { loadFavorites, toggleFavoriteAsync } from "@/lib/favorites";
import { readLikes, toggleLike } from "@/lib/likes";

export type ReelVideo = {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
};

function embedSrc(id: string, active: boolean) {
  const params = new URLSearchParams({
    rel: "0",
    playsinline: "1",
    cc_load_policy: "1",
    hl: "pt",
    modestbranding: "1",
  });
  if (active) {
    params.set("autoplay", "1");
  }
  return `https://www.youtube-nocookie.com/embed/${id}?${params.toString()}`;
}

export function ShortsReel({
  videos,
  initialId,
  onActiveIdChange,
}: {
  videos: ReelVideo[];
  initialId: string;
  onActiveIdChange: (id: string) => void;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Map<string, HTMLElement>>(new Map());
  const [activeId, setActiveId] = useState(initialId);
  const activeIdRef = useRef(activeId);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [likes, setLikes] = useState<string[]>([]);

  activeIdRef.current = activeId;

  const activeIndex = useMemo(
    () => Math.max(0, videos.findIndex((item) => item.id === activeId)),
    [videos, activeId],
  );

  useEffect(() => {
    void loadFavorites().then(({ ids }) => setFavorites(ids));
    setLikes(readLikes());
  }, []);

  useEffect(() => {
    setActiveId(initialId);
  }, [initialId]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const scrollToInitial = () => {
      const slide = slideRefs.current.get(initialId);
      if (!slide) return;
      scroller.scrollTop = slide.offsetTop;
    };

    scrollToInitial();
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(scrollToInitial);
    });
    return () => cancelAnimationFrame(raf);
  }, [videos, initialId]);

  const commitActive = useCallback(
    (id: string) => {
      setActiveId(id);
      onActiveIdChange(id);
    },
    [onActiveIdChange],
  );

  useEffect(() => {
    const root = scrollerRef.current;
    if (!root || videos.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.55)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const top = visible[0]?.target as HTMLElement | undefined;
        const id = top?.dataset.videoId;
        if (id && id !== activeIdRef.current) commitActive(id);
      },
      { root, threshold: [0.55, 0.72, 0.9] },
    );

    slideRefs.current.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [videos, commitActive]);

  const mountIframe = (index: number) => Math.abs(index - activeIndex) <= 1;
  const activeVideo = videos[activeIndex];
  const liked = activeVideo ? likes.includes(activeVideo.id) : false;
  const saved = activeVideo ? favorites.includes(activeVideo.id) : false;

  return (
    <div className="shorts-reel-wrap" data-testid="shorts-reel-shell">
      <header className="shorts-reel-chrome">
        <Link
          href="/"
          className="shorts-reel-back"
          aria-label="Voltar ao início"
          onClick={(e) => onHomeIconClick(e, false)}
        >
          <span className="shorts-reel-back-arrow" aria-hidden>
            ←
          </span>
          <NavIcon id="home" active className="shorts-reel-back-home" />
          <span className="shorts-reel-back-label">Início</span>
        </Link>
      </header>

      {activeVideo ? (
        <aside className="shorts-reel-actions" aria-label="Curtir e favoritar">
          <button
            type="button"
            className={`shorts-reel-action${liked ? " shorts-reel-action--on shorts-reel-action--heart" : ""}`}
            aria-pressed={liked}
            aria-label={liked ? "Remover curtida" : "Curtir este Short"}
            onClick={() => setLikes(toggleLike(activeVideo.id))}
          >
            <NavIcon id="heart" active={liked} className="h-7 w-7" />
            <span className="shorts-reel-action-label">Curti</span>
          </button>
          <button
            type="button"
            className={`shorts-reel-action${saved ? " shorts-reel-action--on shorts-reel-action--star" : ""}`}
            aria-pressed={saved}
            aria-label={saved ? "Remover dos favoritos" : "Guardar nos favoritos"}
            onClick={() => {
              void toggleFavoriteAsync(activeVideo.id).then(({ ids }) => setFavorites(ids));
            }}
          >
            <NavIcon id="star" active={saved} className="h-7 w-7" />
            <span className="shorts-reel-action-label">Favorito</span>
          </button>
        </aside>
      ) : null}

      <div ref={scrollerRef} className="shorts-reel" aria-label="Rolagem de Shorts">
        {videos.map((video, index) => {
          const active = video.id === activeId;
          const showPlayer = mountIframe(index);
          return (
            <article
              key={video.id}
              ref={(node) => {
                if (node) slideRefs.current.set(video.id, node);
                else slideRefs.current.delete(video.id);
              }}
              data-video-id={video.id}
              className="shorts-reel-slide"
              aria-current={active ? "true" : undefined}
            >
              <div className="shorts-reel-player">
                {showPlayer ? (
                  <iframe
                    key={`${video.id}-${active ? "on" : "off"}`}
                    className="shorts-reel-iframe"
                    src={embedSrc(video.id, active)}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={video.thumbnail}
                    alt=""
                    aria-hidden="true"
                    className="shorts-reel-poster"
                  />
                )}
              </div>
              <div className="shorts-reel-caption">
                <p className="shorts-reel-channel">{video.channel}</p>
                <h1 className="shorts-reel-title">{video.title}</h1>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}