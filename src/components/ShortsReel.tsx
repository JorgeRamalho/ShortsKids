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
    // No iframe, loop exige playlist com o mesmo id do vídeo.
    params.set("loop", "1");
    params.set("playlist", id);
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
  const activeIndexRef = useRef(0);
  const stepLockRef = useRef(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const gestureLayerRef = useRef<HTMLDivElement>(null);
  const touchStartYRef = useRef<number | null>(null);
  const videosRef = useRef(videos);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [likes, setLikes] = useState<string[]>([]);

  videosRef.current = videos;
  activeIdRef.current = activeId;

  const activeIndex = useMemo(
    () => Math.max(0, videos.findIndex((item) => item.id === activeId)),
    [videos, activeId],
  );

  activeIndexRef.current = activeIndex;

  useEffect(() => {
    void loadFavorites().then(({ ids }) => setFavorites(ids));
    setLikes(readLikes());
  }, []);

  useEffect(() => {
    setActiveId(initialId);
  }, [initialId]);

  const scrollToIndex = useCallback((index: number, behavior: ScrollBehavior = "auto") => {
    const scroller = scrollerRef.current;
    if (!scroller) return false;
    const list = videosRef.current;
    const byId = list[index] ? slideRefs.current.get(list[index]!.id) : undefined;
    const slide =
      byId ??
      (scroller.querySelectorAll(".shorts-reel-slide")[index] as HTMLElement | undefined);
    if (!slide) return false;
    scroller.scrollTo({ top: slide.offsetTop, behavior });
    return true;
  }, []);

  const scrollToVideoId = useCallback(
    (id: string, behavior: ScrollBehavior = "auto") => {
      const index = videosRef.current.findIndex((item) => item.id === id);
      if (index < 0) return;
      scrollToIndex(index, behavior);
    },
    [scrollToIndex],
  );

  const commitActive = useCallback(
    (id: string) => {
      if (id === activeIdRef.current) return;
      activeIdRef.current = id;
      setActiveId(id);
      onActiveIdChange(id);
    },
    [onActiveIdChange],
  );

  const goToIndex = useCallback(
    (index: number, behavior: ScrollBehavior = "smooth") => {
      const list = videosRef.current;
      if (index < 0 || index >= list.length) return false;
      const video = list[index]!;
      if (!scrollToIndex(index, behavior)) return false;
      commitActive(video.id);
      return true;
    },
    [commitActive, scrollToIndex],
  );

  const syncActiveFromScroll = useCallback(() => {
    if (stepLockRef.current) return;
    const scroller = scrollerRef.current;
    const list = videosRef.current;
    if (!scroller || list.length === 0) return;

    const scrollTop = scroller.scrollTop;
    let bestIndex = 0;
    let bestDistance = Number.POSITIVE_INFINITY;

    list.forEach((video, index) => {
      const slide = slideRefs.current.get(video.id);
      if (!slide) return;
      const distance = Math.abs(slide.offsetTop - scrollTop);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    });

    const id = list[bestIndex]?.id;
    if (id) commitActive(id);
  }, [commitActive]);

  const stepReel = useCallback(
    (direction: 1 | -1) => {
      if (stepLockRef.current) return;
      const nextIndex = activeIndexRef.current + direction;
      if (!goToIndex(nextIndex, "auto")) return;
      stepLockRef.current = true;
      window.setTimeout(() => {
        stepLockRef.current = false;
        syncActiveFromScroll();
      }, 120);
    },
    [goToIndex, syncActiveFromScroll],
  );

  useEffect(() => {
    setActiveId(initialId);
    activeIdRef.current = initialId;

    const scroller = scrollerRef.current;
    if (!scroller) return;

    const scrollToInitial = () => scrollToVideoId(initialId, "auto");
    scrollToInitial();
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(scrollToInitial);
    });
    return () => cancelAnimationFrame(raf);
  }, [videos, initialId, scrollToVideoId]);

  useEffect(() => {
    const shell = wrapRef.current;
    const scroller = scrollerRef.current;
    if (!shell || !scroller) return;

    const eventInsideShell = (event: Event) => {
      const target = event.target;
      if (!(target instanceof Node)) return false;
      return shell.contains(target);
    };

    const onWheel = (event: WheelEvent) => {
      if (!eventInsideShell(event)) return;
      if (event.ctrlKey) return;
      if (Math.abs(event.deltaY) < 8) return;
      event.preventDefault();
      // Roda para baixo → próximo; para cima → Short anterior (estilo YouTube).
      stepReel(event.deltaY > 0 ? 1 : -1);
    };

    const onTouchStart = (event: TouchEvent) => {
      if (!eventInsideShell(event)) return;
      touchStartYRef.current = event.changedTouches[0]?.clientY ?? null;
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (!eventInsideShell(event)) return;
      const startY = touchStartYRef.current;
      touchStartYRef.current = null;
      if (startY === null) return;
      const endY = event.changedTouches[0]?.clientY;
      if (endY === undefined) return;
      const delta = startY - endY;
      if (Math.abs(delta) < 40) return;
      event.preventDefault();
      // Dedo sobe → próximo Short; desce → anterior.
      stepReel(delta > 0 ? 1 : -1);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        !shell.contains(active) &&
        (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable)
      ) {
        return;
      }
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        stepReel(1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        stepReel(-1);
      }
    };

    document.addEventListener("wheel", onWheel, { passive: false, capture: true });
    shell.addEventListener("touchstart", onTouchStart, { passive: true });
    shell.addEventListener("touchend", onTouchEnd, { passive: false });
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("wheel", onWheel, { capture: true });
      shell.removeEventListener("touchstart", onTouchStart);
      shell.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [stepReel]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    let scrollTimer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => syncActiveFromScroll(), 90);
    };

    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      if (scrollTimer) clearTimeout(scrollTimer);
    };
  }, [videos, syncActiveFromScroll]);

  const mountIframe = (index: number) => Math.abs(index - activeIndex) <= 1;
  const activeVideo = videos[activeIndex];
  const liked = activeVideo ? likes.includes(activeVideo.id) : false;
  const saved = activeVideo ? favorites.includes(activeVideo.id) : false;

  return (
    <div ref={wrapRef} className="shorts-reel-wrap" data-testid="shorts-reel-shell">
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
                {active ? (
                  <div
                    ref={active ? gestureLayerRef : undefined}
                    className="shorts-reel-gesture-layer"
                    aria-hidden="true"
                  />
                ) : null}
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