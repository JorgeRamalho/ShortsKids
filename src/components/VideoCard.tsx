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

export function VideoCard({
  video,
  category,
}: {
  video: FeedVideo;
  category?: string;
}) {
  const query =
    category && category !== "todos"
      ? `?category=${encodeURIComponent(category)}`
      : "";
  return (
    <Link
      href={`/assistir/${video.id}${query}`}
      className="kid-card card-hit group overflow-hidden"
      aria-label={`Assistir: ${video.title}, canal ${video.channel}`}
    >
      <div className="relative aspect-[9/14] overflow-hidden bg-sky/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={video.thumbnail}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-extrabold">
          {video.ageBand} anos
        </span>
      </div>
      <div className="space-y-2 p-4">
        <h3 className="line-clamp-2 text-base font-extrabold leading-snug">{video.title}</h3>
        <p className="text-sm text-muted">{video.channel}</p>
        <div className="flex flex-wrap gap-2">
          {video.categoryIds.slice(0, 2).map((id) => (
            <span key={id} className="rounded-full bg-mint/20 px-2 py-1 text-xs font-bold">
              {CATEGORY_LABELS[id]}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}