"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Video {
  id: string;
  title: string;
  slug: string;
  thumbnail: string | null;
  views: number;
  duration: string | null;
  createdAt: string;
  categories: { category: { id: string; name: string } }[];
  stars: { star: { id: string; name: string } }[];
}

export default function VideosPage() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(
    null
  );

  async function fetchVideos(query?: string) {
    try {
      const url = query
        ? `/api/admin/videos?search=${encodeURIComponent(query)}`
        : "/api/admin/videos";
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) {
        setVideos(data);
      }
    } catch {
      setError("Failed to load videos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchVideos();
  }, []);

  function handleSearchChange(value: string) {
    setSearch(value);
    if (searchTimeout) clearTimeout(searchTimeout);

    const timeout = setTimeout(() => {
      fetchVideos(value || undefined);
    }, 300);
    setSearchTimeout(timeout);
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    setError("");

    try {
      const res = await fetch(`/api/admin/videos/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to delete video");
        return;
      }

      setVideos((prev) => prev.filter((v) => v.id !== id));
    } catch {
      setError("Failed to delete video");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading videos...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Videos</h1>
        <Link
          href="/admin/videos/new"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          Add Video
        </Link>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-600 text-red-300 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search videos..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Videos Table */}
      {videos.length === 0 ? (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-8 text-center text-gray-400">
          {search ? "No videos match your search." : "No videos yet."}
          {!search && (
            <>
              {" "}
              <Link
                href="/admin/videos/new"
                className="text-blue-400 hover:text-blue-300"
              >
                Add your first video
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                    Video
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                    Categories
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                    Stars
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                    Views
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="text-right px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {videos.map((video) => (
                  <tr key={video.id} className="hover:bg-gray-750">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-12 bg-gray-700 rounded overflow-hidden flex-shrink-0">
                          {video.thumbnail ? (
                            <img
                              src={video.thumbnail}
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg
                                className="w-5 h-5 text-gray-500"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                                />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate max-w-xs">
                            {video.title}
                          </p>
                          {video.duration && (
                            <p className="text-gray-500 text-xs mt-0.5">
                              {video.duration}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {video.categories.length > 0 ? (
                          video.categories.map((vc) => (
                            <span
                              key={vc.category.id}
                              className="inline-block px-2 py-0.5 bg-gray-700 text-gray-300 text-xs rounded"
                            >
                              {vc.category.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-500 text-sm">--</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {video.stars.length > 0 ? (
                          video.stars.map((vs) => (
                            <span
                              key={vs.star.id}
                              className="inline-block px-2 py-0.5 bg-purple-900/50 text-purple-300 text-xs rounded"
                            >
                              {vs.star.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-gray-500 text-sm">--</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-300 text-sm">
                      {video.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-gray-400 text-sm whitespace-nowrap">
                      {new Date(video.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <Link
                          href={`/admin/videos/edit/${video.id}`}
                          className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white text-sm rounded transition-colors"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(video.id, video.title)}
                          className="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
