"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";
import VideoCard from "@/components/VideoCard";

interface VideoResult {
  id: string;
  slug: string;
  title: string;
  thumbnail: string | null;
  duration: string | null;
  views: number;
  createdAt: string;
  stars: { star: { name: string; slug: string } }[];
}

interface APIResponse {
  videos: VideoResult[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const [results, setResults] = useState<VideoResult[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [q]);

  useEffect(() => {
    if (!q.trim()) {
      setResults([]);
      setTotal(0);
      return;
    }

    setLoading(true);
    fetch(`/api/videos?search=${encodeURIComponent(q)}&page=${page}&limit=20`)
      .then((res) => res.json())
      .then((data: APIResponse) => {
        setResults(data.videos);
        setTotal(data.pagination.total);
        setTotalPages(data.pagination.totalPages);
      })
      .catch(() => {
        setResults([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [q, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-2">Search Results</h1>
      {q && (
        <p className="text-gray-500 mb-8">
          {loading ? "Searching..." : `${total} results for "${q}"`}
        </p>
      )}

      {!q && (
        <p className="text-gray-500 text-center py-12">Enter a search term to find videos.</p>
      )}

      {loading && (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!loading && results.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {results.map((video) => (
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              {page > 1 && (
                <button
                  onClick={() => setPage(page - 1)}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 rounded-lg text-sm transition-colors"
                >
                  Previous
                </button>
              )}
              <span className="text-gray-400 text-sm px-3">
                Page {page} of {totalPages}
              </span>
              {page < totalPages && (
                <button
                  onClick={() => setPage(page + 1)}
                  className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-gray-300 rounded-lg text-sm transition-colors"
                >
                  Next
                </button>
              )}
            </div>
          )}
        </>
      )}

      {!loading && q && results.length === 0 && (
        <p className="text-gray-500 text-center py-12">No videos found matching your search.</p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-white mb-8">Search Results</h1>
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
          </div>
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
