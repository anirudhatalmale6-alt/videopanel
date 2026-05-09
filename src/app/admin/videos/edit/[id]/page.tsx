"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter, useParams } from "next/navigation";

interface Category {
  id: string;
  name: string;
}

interface Star {
  id: string;
  name: string;
}

interface Site {
  id: string;
  name: string;
}

interface VideoData {
  id: string;
  title: string;
  description: string | null;
  affiliateUrl: string | null;
  duration: string | null;
  thumbnail: string | null;
  videoFile: string;
  categories: { category: { id: string; name: string } }[];
  stars: { star: { id: string; name: string } }[];
  sites: { site: { id: string; name: string } }[];
}

export default function EditVideoPage() {
  const router = useRouter();
  const params = useParams();
  const videoId = params.id as string;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [affiliateUrl, setAffiliateUrl] = useState("");
  const [duration, setDuration] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStars, setSelectedStars] = useState<string[]>([]);
  const [selectedSites, setSelectedSites] = useState<string[]>([]);

  const [existingThumbnail, setExistingThumbnail] = useState<string | null>(
    null
  );
  const [existingVideoFile, setExistingVideoFile] = useState<string>("");

  const [categories, setCategories] = useState<Category[]>([]);
  const [stars, setStars] = useState<Star[]>([]);
  const [sites, setSites] = useState<Site[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const [videoRes, catRes, starRes, siteRes] = await Promise.all([
          fetch(`/api/admin/videos/${videoId}`),
          fetch("/api/admin/categories"),
          fetch("/api/admin/stars"),
          fetch("/api/admin/sites"),
        ]);

        if (!videoRes.ok) {
          setError("Video not found");
          setLoading(false);
          return;
        }

        const video: VideoData = await videoRes.json();
        const catData = await catRes.json();
        const starData = await starRes.json();
        const siteData = await siteRes.json();

        // Populate form
        setTitle(video.title);
        setDescription(video.description || "");
        setAffiliateUrl(video.affiliateUrl || "");
        setDuration(video.duration || "");
        setExistingThumbnail(video.thumbnail);
        setExistingVideoFile(video.videoFile);
        setSelectedCategories(video.categories.map((vc) => vc.category.id));
        setSelectedStars(video.stars.map((vs) => vs.star.id));
        setSelectedSites(video.sites.map((vs) => vs.site.id));

        if (Array.isArray(catData)) setCategories(catData);
        if (Array.isArray(starData)) setStars(starData);
        if (Array.isArray(siteData)) setSites(siteData);
      } catch {
        setError("Failed to load video data");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [videoId]);

  function toggleSelection(
    id: string,
    selected: string[],
    setter: (v: string[]) => void
  ) {
    if (selected.includes(id)) {
      setter(selected.filter((s) => s !== id));
    } else {
      setter([...selected, id]);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    setSubmitting(true);
    setError("");
    setUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("affiliateUrl", affiliateUrl.trim());
      fd.append("duration", duration.trim());
      fd.append("categoryIds", selectedCategories.join(","));
      fd.append("starIds", selectedStars.join(","));
      fd.append("siteIds", selectedSites.join(","));
      if (videoFile) fd.append("videoFile", videoFile);
      if (thumbnail) fd.append("thumbnail", thumbnail);

      const result = await new Promise<{ ok: boolean; error?: string }>(
        (resolve) => {
          const xhr = new XMLHttpRequest();

          xhr.upload.addEventListener("progress", (e) => {
            if (e.lengthComputable) {
              const pct = Math.round((e.loaded / e.total) * 100);
              setUploadProgress(pct);
            }
          });

          xhr.addEventListener("load", () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve({ ok: true });
            } else {
              try {
                const data = JSON.parse(xhr.responseText);
                resolve({ ok: false, error: data.error });
              } catch {
                resolve({ ok: false, error: "Update failed" });
              }
            }
          });

          xhr.addEventListener("error", () => {
            resolve({ ok: false, error: "Network error" });
          });

          xhr.open("PUT", `/api/admin/videos/${videoId}`);
          xhr.send(fd);
        }
      );

      if (!result.ok) {
        setError(result.error || "Failed to update video");
        return;
      }

      router.push("/admin/videos");
    } catch {
      setError("Failed to update video");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading video data...</div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-white mb-6">Edit Video</h1>

      {error && (
        <div className="bg-red-900/50 border border-red-600 text-red-300 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Basic Info</h2>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Video title"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              placeholder="Video description"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Affiliate URL
              </label>
              <input
                type="url"
                value={affiliateUrl}
                onChange={(e) => setAffiliateUrl(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. 12:34"
              />
            </div>
          </div>
        </div>

        {/* Files */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-white">Files</h2>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Video File (leave empty to keep current)
            </label>
            {existingVideoFile && (
              <p className="text-gray-500 text-xs mb-2">
                Current: {existingVideoFile.split("/").pop()}
              </p>
            )}
            <input
              type="file"
              accept="video/*"
              onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600"
            />
            {videoFile && (
              <p className="text-gray-400 text-sm mt-1">
                New: {videoFile.name} (
                {(videoFile.size / (1024 * 1024)).toFixed(1)} MB)
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              Thumbnail Image (leave empty to keep current)
            </label>
            {existingThumbnail && (
              <div className="mb-2">
                <img
                  src={existingThumbnail}
                  alt="Current thumbnail"
                  className="w-32 h-20 object-cover rounded-lg"
                />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setThumbnail(e.target.files?.[0] || null)}
              className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-3">Categories</h2>
          {categories.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No categories available. Create some first.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {categories.map((cat) => (
                <label
                  key={cat.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                    selectedCategories.includes(cat.id)
                      ? "bg-blue-600/20 border border-blue-500"
                      : "bg-gray-700 border border-gray-600 hover:border-gray-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.id)}
                    onChange={() =>
                      toggleSelection(
                        cat.id,
                        selectedCategories,
                        setSelectedCategories
                      )
                    }
                    className="rounded border-gray-500 bg-gray-600 text-blue-600 focus:ring-blue-500 focus:ring-offset-0"
                  />
                  <span className="text-gray-300 text-sm">{cat.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Stars */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-3">Stars</h2>
          {stars.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No stars available. Create some first.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {stars.map((star) => (
                <label
                  key={star.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                    selectedStars.includes(star.id)
                      ? "bg-purple-600/20 border border-purple-500"
                      : "bg-gray-700 border border-gray-600 hover:border-gray-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedStars.includes(star.id)}
                    onChange={() =>
                      toggleSelection(
                        star.id,
                        selectedStars,
                        setSelectedStars
                      )
                    }
                    className="rounded border-gray-500 bg-gray-600 text-purple-600 focus:ring-purple-500 focus:ring-offset-0"
                  />
                  <span className="text-gray-300 text-sm">{star.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Sites */}
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-white mb-3">Sites</h2>
          {sites.length === 0 ? (
            <p className="text-gray-500 text-sm">
              No sites available. Create some first.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {sites.map((site) => (
                <label
                  key={site.id}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
                    selectedSites.includes(site.id)
                      ? "bg-orange-600/20 border border-orange-500"
                      : "bg-gray-700 border border-gray-600 hover:border-gray-500"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedSites.includes(site.id)}
                    onChange={() =>
                      toggleSelection(
                        site.id,
                        selectedSites,
                        setSelectedSites
                      )
                    }
                    className="rounded border-gray-500 bg-gray-600 text-orange-600 focus:ring-orange-500 focus:ring-offset-0"
                  />
                  <span className="text-gray-300 text-sm">{site.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Upload Progress */}
        {submitting && uploadProgress > 0 && (
          <div className="bg-gray-800 rounded-lg border border-gray-700 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-300">Uploading...</span>
              <span className="text-sm text-gray-400">{uploadProgress}%</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Submit */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            {submitting ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={() => router.push("/admin/videos")}
            className="px-8 py-2.5 bg-gray-600 hover:bg-gray-500 text-white font-medium rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
