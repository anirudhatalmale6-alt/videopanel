"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Video {
  id: string;
  title: string;
  thumbnail: string | null;
  views: number;
  createdAt: string;
  categories: { category: { name: string } }[];
}

interface Stats {
  videos: number;
  categories: number;
  stars: number;
  sites: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({
    videos: 0,
    categories: 0,
    stars: 0,
    sites: 0,
  });
  const [recentVideos, setRecentVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [videosRes, categoriesRes, starsRes, sitesRes] =
          await Promise.all([
            fetch("/api/admin/videos"),
            fetch("/api/admin/categories"),
            fetch("/api/admin/stars"),
            fetch("/api/admin/sites"),
          ]);

        const videos = await videosRes.json();
        const categories = await categoriesRes.json();
        const stars = await starsRes.json();
        const sites = await sitesRes.json();

        if (Array.isArray(videos)) {
          setStats({
            videos: videos.length,
            categories: Array.isArray(categories) ? categories.length : 0,
            stars: Array.isArray(stars) ? stars.length : 0,
            sites: Array.isArray(sites) ? sites.length : 0,
          });
          setRecentVideos(videos.slice(0, 5));
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading dashboard...</div>
      </div>
    );
  }

  const statCards = [
    {
      label: "Videos",
      value: stats.videos,
      href: "/admin/videos",
      color: "bg-blue-600",
      icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
    },
    {
      label: "Categories",
      value: stats.categories,
      href: "/admin/categories",
      color: "bg-green-600",
      icon: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z",
    },
    {
      label: "Stars",
      value: stats.stars,
      href: "/admin/stars",
      color: "bg-purple-600",
      icon: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
    },
    {
      label: "Sites",
      value: stats.sites,
      href: "/admin/sites",
      color: "bg-orange-600",
      icon: "M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9",
    },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-gray-800 rounded-lg p-5 border border-gray-700 hover:border-gray-600 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm">{card.label}</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {card.value}
                </p>
              </div>
              <div
                className={`${card.color} p-3 rounded-lg`}
              >
                <svg
                  className="w-6 h-6 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d={card.icon}
                  />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Videos */}
      <div className="bg-gray-800 rounded-lg border border-gray-700">
        <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Recent Videos</h2>
          <Link
            href="/admin/videos"
            className="text-sm text-blue-400 hover:text-blue-300"
          >
            View all
          </Link>
        </div>

        {recentVideos.length === 0 ? (
          <div className="p-6 text-center text-gray-400">
            No videos yet.{" "}
            <Link
              href="/admin/videos/new"
              className="text-blue-400 hover:text-blue-300"
            >
              Add your first video
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-700">
            {recentVideos.map((video) => (
              <div
                key={video.id}
                className="px-6 py-4 flex items-center gap-4"
              >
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
                        className="w-6 h-6 text-gray-500"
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
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium truncate">
                    {video.title}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {video.categories
                      .map((c) => c.category.name)
                      .join(", ") || "No categories"}
                  </p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-gray-300 text-sm">
                    {video.views.toLocaleString()} views
                  </p>
                  <p className="text-gray-500 text-xs">
                    {new Date(video.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
