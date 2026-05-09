import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Sites - VideoPanel",
};

export default async function SitesPage() {
  const sites = await prisma.site.findMany({
    orderBy: { sortOrder: "asc" },
    include: { _count: { select: { videos: true } } },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-8">Browse by Site</h1>

      {sites.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {sites.map((site) => (
            <Link
              key={site.id}
              href={`/sites/${site.slug}`}
              className="group bg-gray-900 rounded-lg overflow-hidden hover:bg-gray-800 border border-gray-800 hover:border-gray-700 transition-all p-6 text-center"
            >
              {site.logo ? (
                <img
                  src={site.logo}
                  alt={site.name}
                  className="w-20 h-20 object-contain mx-auto mb-4 rounded"
                  loading="lazy"
                />
              ) : (
                <div className="w-20 h-20 bg-gray-800 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <svg className="w-10 h-10 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
                  </svg>
                </div>
              )}
              <h3 className="text-white font-medium group-hover:text-orange-400 transition-colors truncate">
                {site.name}
              </h3>
              <p className="text-gray-500 text-sm mt-1">{site._count.videos} videos</p>
              {site.url && (
                <p className="text-gray-600 text-xs mt-1 truncate">{site.url}</p>
              )}
            </Link>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 text-center py-12">No sites yet.</p>
      )}
    </div>
  );
}
