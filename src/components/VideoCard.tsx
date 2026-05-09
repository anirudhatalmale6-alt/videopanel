import Link from "next/link";

interface VideoCardProps {
  slug: string;
  title: string;
  thumbnail: string | null;
  duration: string | null;
  views: number;
  createdAt: string | Date;
  stars?: { star: { name: string; slug: string } }[];
}

function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return views.toString();
}

function timeAgo(date: string | Date): string {
  const now = new Date();
  const then = new Date(date);
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 31536000) return `${Math.floor(diff / 2592000)}mo ago`;
  return `${Math.floor(diff / 31536000)}y ago`;
}

export default function VideoCard({
  slug,
  title,
  thumbnail,
  duration,
  views,
  createdAt,
  stars,
}: VideoCardProps) {
  return (
    <Link href={`/video/${slug}`} className="group block">
      <div className="bg-gray-900 rounded-lg overflow-hidden transition-colors hover:bg-gray-800">
        {/* Thumbnail */}
        <div className="relative aspect-video bg-gray-800 overflow-hidden">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-800">
              <svg
                className="w-16 h-16 text-gray-600"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          )}
          {/* Play icon overlay */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
            <div className="w-12 h-12 rounded-full bg-orange-500/90 flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white ml-0.5"
                fill="currentColor"
                viewBox="0 0 24 24"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
          {/* Duration badge */}
          {duration && (
            <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">
              {duration}
            </span>
          )}
        </div>
        {/* Info */}
        <div className="p-3">
          <h3 className="text-white text-sm font-medium line-clamp-2 leading-snug mb-1">
            {title}
          </h3>
          {stars && stars.length > 0 && (
            <p className="text-gray-500 text-xs truncate mb-1">
              {stars.map((s) => s.star.name).join(", ")}
            </p>
          )}
          <div className="flex items-center gap-2 text-gray-500 text-xs">
            <span>{formatViews(views)} views</span>
            <span>-</span>
            <span>{timeAgo(createdAt)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
