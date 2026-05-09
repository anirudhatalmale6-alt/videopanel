import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VideoCard from "@/components/VideoCard";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props) {
  const site = await prisma.site.findUnique({
    where: { slug: params.slug },
  });
  if (!site) return { title: "Not Found" };
  return { title: `${site.name} - VideoPanel` };
}

export default async function SitePage({ params }: Props) {
  const site = await prisma.site.findUnique({
    where: { slug: params.slug },
    include: {
      videos: {
        include: {
          video: {
            include: {
              stars: { include: { star: true } },
            },
          },
        },
        orderBy: { video: { createdAt: "desc" } },
      },
    },
  });

  if (!site) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-300 transition-colors">Home</Link>
        <span>/</span>
        <Link href="/sites" className="hover:text-gray-300 transition-colors">Sites</Link>
        <span>/</span>
        <span className="text-gray-300">{site.name}</span>
      </div>

      {/* Site header */}
      <div className="flex flex-col sm:flex-row items-start gap-6 mb-10">
        <div className="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-gray-800 flex items-center justify-center p-2">
          {site.logo ? (
            <img
              src={site.logo}
              alt={site.name}
              className="w-full h-full object-contain"
            />
          ) : (
            <svg className="w-12 h-12 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
            </svg>
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white mb-1">{site.name}</h1>
          {site.url && (
            <a
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-orange-500 hover:text-orange-400 text-sm transition-colors"
            >
              {site.url}
            </a>
          )}
          <p className="text-gray-500 mt-2">{site.videos.length} videos</p>
        </div>
      </div>

      {/* Videos */}
      {site.videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {site.videos.map(({ video }) => (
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
      ) : (
        <p className="text-gray-500 text-center py-12">No videos from this site yet.</p>
      )}
    </div>
  );
}
