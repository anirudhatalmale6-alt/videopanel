import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VideoCard from "@/components/VideoCard";

interface Props {
  params: { slug: string };
}

function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M views`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K views`;
  return `${views} views`;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

function formatFileSize(bytes: number | null): string {
  if (!bytes) return "";
  if (bytes >= 1_073_741_824) return `${(bytes / 1_073_741_824).toFixed(1)} GB`;
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

export async function generateMetadata({ params }: Props) {
  const video = await prisma.video.findUnique({
    where: { slug: params.slug },
  });
  if (!video) return { title: "Not Found" };
  return {
    title: `${video.title} - VideoPanel`,
    description: video.description || `Watch ${video.title} on VideoPanel`,
  };
}

export default async function VideoPage({ params }: Props) {
  const video = await prisma.video.findUnique({
    where: { slug: params.slug },
    include: {
      categories: { include: { category: true } },
      stars: { include: { star: true } },
      sites: { include: { site: true } },
    },
  });

  if (!video) notFound();

  // Increment views
  await prisma.video.update({
    where: { slug: params.slug },
    data: { views: { increment: 1 } },
  });

  const viewCount = video.views + 1;

  // Get related videos (same first category, excluding this one)
  let relatedVideos: Array<{
    id: string;
    slug: string;
    title: string;
    thumbnail: string | null;
    duration: string | null;
    views: number;
    createdAt: Date;
    stars: { star: { name: string; slug: string } }[];
  }> = [];

  if (video.categories.length > 0) {
    const related = await prisma.video.findMany({
      where: {
        id: { not: video.id },
        categories: {
          some: {
            categoryId: video.categories[0].categoryId,
          },
        },
      },
      include: {
        stars: { include: { star: true } },
      },
      take: 6,
      orderBy: { createdAt: "desc" },
    });
    relatedVideos = related;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
        <Link href="/" className="hover:text-gray-300 transition-colors">Home</Link>
        <span>/</span>
        <span className="text-gray-300 truncate">{video.title}</span>
      </div>

      {/* Video player */}
      <div className="bg-black rounded-xl overflow-hidden mb-6">
        <div className="relative w-full" style={{ maxHeight: "70vh" }}>
          <video
            controls
            className="w-full max-h-[70vh] mx-auto"
            poster={video.thumbnail || undefined}
            preload="metadata"
          >
            <source src={video.videoFile} />
            Your browser does not support the video tag.
          </video>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">{video.title}</h1>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                </svg>
                {formatViews(viewCount)}
              </span>
              <span>{formatDate(video.createdAt)}</span>
              {video.duration && <span>{video.duration}</span>}
              {video.fileSize && <span>{formatFileSize(video.fileSize)}</span>}
              {video.format && <span className="uppercase">{video.format}</span>}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-3">
            {video.affiliateUrl && (
              <a
                href={video.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                Watch Full Video
              </a>
            )}
            <a
              href={video.videoFile}
              download
              className="inline-flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-white font-medium px-5 py-3 rounded-lg border border-gray-700 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download
            </a>
          </div>

          {/* Description */}
          {video.description && (
            <div className="bg-gray-900 rounded-lg p-4">
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-line">
                {video.description}
              </p>
            </div>
          )}

          {/* Tags */}
          <div className="space-y-4">
            {video.categories.length > 0 && (
              <div>
                <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Categories</h3>
                <div className="flex flex-wrap gap-2">
                  {video.categories.map(({ category }) => (
                    <Link
                      key={category.id}
                      href={`/categories/${category.slug}`}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-orange-400 px-3 py-1.5 rounded-md text-sm transition-colors"
                    >
                      {category.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {video.stars.length > 0 && (
              <div>
                <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Stars</h3>
                <div className="flex flex-wrap gap-2">
                  {video.stars.map(({ star }) => (
                    <Link
                      key={star.id}
                      href={`/stars/${star.slug}`}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-orange-400 px-3 py-1.5 rounded-md text-sm transition-colors"
                    >
                      {star.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {video.sites.length > 0 && (
              <div>
                <h3 className="text-xs text-gray-500 uppercase tracking-wider mb-2">Sites</h3>
                <div className="flex flex-wrap gap-2">
                  {video.sites.map(({ site }) => (
                    <Link
                      key={site.id}
                      href={`/sites/${site.slug}`}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-orange-400 px-3 py-1.5 rounded-md text-sm transition-colors"
                    >
                      {site.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Stars info */}
        <div className="space-y-4">
          {video.stars.length > 0 && (
            <div className="bg-gray-900 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Featuring</h3>
              <div className="space-y-3">
                {video.stars.map(({ star }) => (
                  <Link
                    key={star.id}
                    href={`/stars/${star.slug}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-800 shrink-0">
                      {star.photo ? (
                        <img src={star.photo} alt={star.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <span className="text-sm text-gray-300 group-hover:text-orange-400 transition-colors">
                      {star.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {video.sites.length > 0 && (
            <div className="bg-gray-900 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-white mb-3">From</h3>
              {video.sites.map(({ site }) => (
                <Link
                  key={site.id}
                  href={`/sites/${site.slug}`}
                  className="flex items-center gap-3 group"
                >
                  <div className="w-10 h-10 rounded overflow-hidden bg-gray-800 shrink-0 flex items-center justify-center p-1">
                    {site.logo ? (
                      <img src={site.logo} alt={site.name} className="w-full h-full object-contain" />
                    ) : (
                      <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
                      </svg>
                    )}
                  </div>
                  <span className="text-sm text-gray-300 group-hover:text-orange-400 transition-colors">
                    {site.name}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Related Videos */}
      {relatedVideos.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-white mb-6">Related Videos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {relatedVideos.map((rv) => (
              <VideoCard
                key={rv.id}
                slug={rv.slug}
                title={rv.title}
                thumbnail={rv.thumbnail}
                duration={rv.duration}
                views={rv.views}
                createdAt={rv.createdAt}
                stars={rv.stars}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
