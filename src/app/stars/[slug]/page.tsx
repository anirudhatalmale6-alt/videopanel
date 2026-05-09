import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VideoCard from "@/components/VideoCard";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props) {
  const star = await prisma.star.findUnique({
    where: { slug: params.slug },
  });
  if (!star) return { title: "Not Found" };
  return { title: `${star.name} - VideoPanel` };
}

export default async function StarPage({ params }: Props) {
  const star = await prisma.star.findUnique({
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

  if (!star) notFound();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-300 transition-colors">Home</Link>
        <span>/</span>
        <Link href="/stars" className="hover:text-gray-300 transition-colors">Stars</Link>
        <span>/</span>
        <span className="text-gray-300">{star.name}</span>
      </div>

      {/* Star profile */}
      <div className="flex flex-col sm:flex-row gap-6 mb-10">
        <div className="w-40 h-40 shrink-0 rounded-lg overflow-hidden bg-gray-800">
          {star.photo ? (
            <img
              src={star.photo}
              alt={star.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <svg className="w-20 h-20 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
              </svg>
            </div>
          )}
        </div>
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">{star.name}</h1>
          <p className="text-gray-500 mb-3">{star.videos.length} videos</p>
          {star.bio && (
            <p className="text-gray-400 text-sm max-w-2xl leading-relaxed">{star.bio}</p>
          )}
        </div>
      </div>

      {/* Videos */}
      {star.videos.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {star.videos.map(({ video }) => (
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
        <p className="text-gray-500 text-center py-12">No videos yet.</p>
      )}
    </div>
  );
}
