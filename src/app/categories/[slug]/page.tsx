import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import VideoCard from "@/components/VideoCard";

interface Props {
  params: { slug: string };
  searchParams: { page?: string };
}

const VIDEOS_PER_PAGE = 20;

export async function generateMetadata({ params }: Props) {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
  });
  if (!category) return { title: "Not Found" };
  return { title: `${category.name} - VideoPanel` };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await prisma.category.findUnique({
    where: { slug: params.slug },
  });

  if (!category) notFound();

  const page = Math.max(1, parseInt(searchParams.page || "1", 10));
  const skip = (page - 1) * VIDEOS_PER_PAGE;

  const [videoLinks, total] = await Promise.all([
    prisma.videoCategory.findMany({
      where: { categoryId: category.id },
      include: {
        video: {
          include: {
            stars: { include: { star: true } },
          },
        },
      },
      orderBy: { video: { createdAt: "desc" } },
      skip,
      take: VIDEOS_PER_PAGE,
    }),
    prisma.videoCategory.count({ where: { categoryId: category.id } }),
  ]);

  const totalPages = Math.ceil(total / VIDEOS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
        <Link href="/" className="hover:text-gray-300 transition-colors">Home</Link>
        <span>/</span>
        <Link href="/categories" className="hover:text-gray-300 transition-colors">Categories</Link>
        <span>/</span>
        <span className="text-gray-300">{category.name}</span>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">{category.name}</h1>
      <p className="text-gray-500 mb-8">{total} videos</p>

      {videoLinks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {videoLinks.map(({ video }) => (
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
        <p className="text-gray-500 text-center py-12">No videos in this category yet.</p>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          {page > 1 && (
            <Link
              href={`/categories/${params.slug}?page=${page - 1}`}
              className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 rounded-lg text-sm transition-colors"
            >
              Previous
            </Link>
          )}
          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 2)
            .map((p, idx, arr) => {
              const prev = arr[idx - 1];
              const showEllipsis = prev !== undefined && p - prev > 1;
              return (
                <span key={p} className="flex items-center gap-2">
                  {showEllipsis && <span className="text-gray-600 px-1">...</span>}
                  <Link
                    href={`/categories/${params.slug}?page=${p}`}
                    className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm transition-colors ${
                      p === page
                        ? "bg-orange-500 text-white"
                        : "bg-gray-900 hover:bg-gray-800 text-gray-300"
                    }`}
                  >
                    {p}
                  </Link>
                </span>
              );
            })}
          {page < totalPages && (
            <Link
              href={`/categories/${params.slug}?page=${page + 1}`}
              className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 rounded-lg text-sm transition-colors"
            >
              Next
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
