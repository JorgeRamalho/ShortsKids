import Link from "next/link";
import { CATEGORY_LABELS } from "@/lib/classifier";
import type { CategoryId } from "@/lib/types";

export interface FeedVideo {
  id: string;
  title: string;
  channel: string;
  thumbnail: string;
  categoryIds: CategoryId[];
  ageBand: string;
  positives: string[];
}

export function VideoCard({ video }: { video: FeedVideo }) {
  return (
    <Link
      href={`/assistir/${video.id}`}
      className="feed-mosaic__item group block w-full touch-manipulation"
    >
      <article className="kid-card feed-card overflow-hidden transition-transform duration-200 active:scale-[0.99] md:active:scale-100">
        <div className="relative aspect-video overflow-hidden bg-ink/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={video.thumbnail}
            alt=""
            className="h-full w-full object-cover transition duration-300 md:group-hover:scale-[1.03]"
            loading="lazy"
            decoding="async"
          />
          <span className="absolute left-2 top-2 rounded-md bg-black/75 px-2 py-0.5 text-[11px] font-extrabold text-white md:left-3 md:top-3 md:rounded-full md:bg-white/90 md:px-3 md:py-1 md:text-xs md:text-ink">
            {video.ageBand} anos
          </span>
        </div>
        <div className="space-y-1.5 p-3 md:space-y-2 md:p-4">
          <h3 className="line-clamp-2 text-[15px] font-extrabold leading-snug md:text-base">{video.title}</h3>
          <p className="text-sm text-muted">{video.channel}</p>
          <div className="hidden flex-wrap gap-2 md:flex">
            {video.categoryIds.slice(0, 2).map((id) => (
              <span key={id} className="rounded-full bg-mint/20 px-2 py-1 text-xs font-bold">
                {CATEGORY_LABELS[id]}
              </span>
            ))}
          </div>
        </div>
      </article>
    </Link>
  );
}