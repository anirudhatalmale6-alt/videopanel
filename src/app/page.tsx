import Link from "next/link";
import { prisma } from "@/lib/prisma";
import VideoCard from "@/components/VideoCard";

export default async function HomePage() {
  const [categories, latestVideos, stars, sites] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.video.findMany({
      take: 12,
      orderBy: { createdAt: "desc" },
      include: {
        stars: { include: { star: true } },
      },
    }),
    prisma.star.findMany({
      take: 8,
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { videos: true } } },
    }),
    prisma.site.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { videos: true } } },
    }),
  ]);

  return (
    <div className="bg-black min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-b from-gray-900 to-black py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4">
            Video<span className="text-orange-500">Panel</span>
          </h1>
          <p className="text-gray-400 text-lg sm:text-xl max-w-2xl mx-auto">
            Premium video content, curated for you
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 space-y-14 pb-12">
        {/* Categories */}
        {categories.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Categories</h2>
              <Link href="/categories" className="text-orange-500 hover:text-orange-400 text-sm font-medium transition-colors">
                View All
              </Link>
            </div>
            <div className="flex flex-wrap gap-3">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-orange-500/50 rounded-lg px-5 py-3 text-sm font-medium text-gray-300 hover:text-orange-400 transition-all"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Latest Videos */}
        {latestVideos.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold text-white mb-6">Latest Videos</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {latestVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  slug={video.slug}
                  title={video.title}
                  thumbnail={video.thumbnail}
                  duration={video.duration}
                  views={video.views}
                  createdAt={video.createdAt}
                  stars={video.stars}
                />
              ))}
            </div>
          </section>
        )}

        {/* Browse by Star */}
        {stars.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Browse by Star</h2>
              <Link href="/stars" className="text-orange-500 hover:text-orange-400 text-sm font-medium transition-colors">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {stars.map((star) => (
                <Link
                  key={star.id}
                  href={`/stars/${star.slug}`}
                  className="group bg-gray-900 rounded-lg overflow-hidden hover:bg-gray-800 transition-colors"
                >
                  <div className="aspect-square bg-gray-800 overflow-hidden">
                    {star.photo ? (
                      <img
                        src={star.photo}
                        alt={star.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-16 h-16 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="text-white text-sm font-medium truncate">{star.name}</h3>
                    <p className="text-gray-500 text-xs">{star._count.videos} videos</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Browse by Site */}
        {sites.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Browse by Site</h2>
              <Link href="/sites" className="text-orange-500 hover:text-orange-400 text-sm font-medium transition-colors">
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {sites.map((site) => (
                <Link
                  key={site.id}
                  href={`/sites/${site.slug}`}
                  className="group bg-gray-900 rounded-lg overflow-hidden hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-all p-4 text-center"
                >
                  {site.logo ? (
                    <img
                      src={site.logo}
                      alt={site.name}
                      className="w-16 h-16 object-contain mx-auto mb-3 rounded"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-800 rounded flex items-center justify-center mx-auto mb-3">
                      <svg className="w-8 h-8 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                      </svg>
                    </div>
                  )}
                  <h3 className="text-white text-sm font-medium truncate">{site.name}</h3>
                  <p className="text-gray-500 text-xs mt-1">{site._count.videos} videos</p>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
