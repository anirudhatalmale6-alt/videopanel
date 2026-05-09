import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Categories - VideoPanel",
};

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { videos: true } } },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">Categories</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className="bg-gray-900 hover:bg-gray-800 border border-gray-800 hover:border-orange-500/50 rounded-lg p-6 text-center transition-all group"
          >
            <h3 className="text-white font-medium group-hover:text-orange-400 transition-colors">
              {cat.name}
            </h3>
            <p className="text-gray-500 text-sm mt-1">{cat._count.videos} videos</p>
          </Link>
        ))}
      </div>
      {categories.length === 0 && (
        <p className="text-gray-500 text-center py-12">No categories yet.</p>
      )}
    </div>
  );
}
