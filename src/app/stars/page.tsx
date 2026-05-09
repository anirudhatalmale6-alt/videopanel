import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Stars - VideoPanel",
};

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default async function StarsPage({
  searchParams,
}: {
  searchParams: { letter?: string };
}) {
  const letter = searchParams.letter?.toUpperCase();

  const where = letter
    ? { name: { startsWith: letter } }
    : {};

  const stars = await prisma.star.findMany({
    where,
    orderBy: { name: "asc" },
    include: { _count: { select: { videos: true } } },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Browse by Star</h1>

      {/* Alphabet filter */}
      <div className="flex flex-wrap gap-1 mb-8">
        <Link
          href="/stars"
          className={`w-9 h-9 flex items-center justify-center rounded text-sm font-medium transition-colors ${
            !letter
              ? "bg-orange-500 text-white"
              : "bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white"
          }`}
        >
          All
        </Link>
        {ALPHABET.map((l) => (
          <Link
            key={l}
            href={`/stars?letter=${l}`}
            className={`w-9 h-9 flex items-center justify-center rounded text-sm font-medium transition-colors ${
              letter === l
                ? "bg-orange-500 text-white"
                : "bg-gray-900 hover:bg-gray-800 text-gray-400 hover:text-white"
            }`}
          >
            {l}
          </Link>
        ))}
      </div>

      {stars.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
      ) : (
        <p className="text-gray-500 text-center py-12">
          {letter ? `No stars starting with "${letter}".` : "No stars yet."}
        </p>
      )}
    </div>
  );
}
