"use client";

import { useEffect, useState, FormEvent } from "react";

interface Star {
  id: string;
  name: string;
  slug: string;
  photo: string | null;
  bio: string | null;
  createdAt: string;
}

export default function StarsPage() {
  const [stars, setStars] = useState<Star[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add form state
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formBio, setFormBio] = useState("");
  const [formPhoto, setFormPhoto] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingStar, setEditingStar] = useState<Star | null>(null);
  const [editName, setEditName] = useState("");
  const [editBio, setEditBio] = useState("");
  const [editPhoto, setEditPhoto] = useState<File | null>(null);

  async function fetchStars() {
    try {
      const res = await fetch("/api/admin/stars");
      const data = await res.json();
      if (Array.isArray(data)) {
        setStars(data);
      }
    } catch {
      setError("Failed to load stars");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStars();
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!formName.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("name", formName.trim());
      if (formBio.trim()) fd.append("bio", formBio.trim());
      if (formPhoto) fd.append("photo", formPhoto);

      const res = await fetch("/api/admin/stars", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to add star");
        return;
      }

      setFormName("");
      setFormBio("");
      setFormPhoto(null);
      setShowForm(false);
      await fetchStars();
    } catch {
      setError("Failed to add star");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editingStar || !editName.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("name", editName.trim());
      fd.append("bio", editBio.trim());
      if (editPhoto) fd.append("photo", editPhoto);

      const res = await fetch(`/api/admin/stars/${editingStar.id}`, {
        method: "PUT",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to update star");
        return;
      }

      setEditingStar(null);
      setEditName("");
      setEditBio("");
      setEditPhoto(null);
      await fetchStars();
    } catch {
      setError("Failed to update star");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    setError("");

    try {
      const res = await fetch(`/api/admin/stars/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to delete star");
        return;
      }

      await fetchStars();
    } catch {
      setError("Failed to delete star");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading stars...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Stars</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingStar(null);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          {showForm ? "Cancel" : "Add Star"}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-600 text-red-300 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {/* Add Star Form */}
      {showForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Star</h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Star name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Bio
              </label>
              <textarea
                value={formBio}
                onChange={(e) => setFormBio(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                placeholder="Short biography"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Photo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormPhoto(e.target.files?.[0] || null)}
                className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {submitting ? "Adding..." : "Add Star"}
            </button>
          </form>
        </div>
      )}

      {/* Edit Star Form */}
      {editingStar && (
        <div className="bg-gray-800 rounded-lg border border-blue-600 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Edit Star: {editingStar.name}
          </h2>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Bio
              </label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                rows={3}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Photo (leave empty to keep current)
              </label>
              {editingStar.photo && (
                <div className="mb-2">
                  <img
                    src={editingStar.photo}
                    alt={editingStar.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditPhoto(e.target.files?.[0] || null)}
                className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
              >
                {submitting ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingStar(null);
                  setEditName("");
                  setEditBio("");
                  setEditPhoto(null);
                }}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-500 text-white font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stars Grid */}
      {stars.length === 0 ? (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-8 text-center text-gray-400">
          No stars yet. Add one above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {stars.map((star) => (
            <div
              key={star.id}
              className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden"
            >
              <div className="aspect-square bg-gray-700 relative">
                {star.photo ? (
                  <img
                    src={star.photo}
                    alt={star.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg
                      className="w-16 h-16 text-gray-500"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                )}
              </div>
              <div className="p-4">
                <h3 className="text-white font-semibold text-lg truncate">
                  {star.name}
                </h3>
                {star.bio && (
                  <p className="text-gray-400 text-sm mt-1 line-clamp-2">
                    {star.bio}
                  </p>
                )}
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => {
                      setEditingStar(star);
                      setEditName(star.name);
                      setEditBio(star.bio || "");
                      setEditPhoto(null);
                      setShowForm(false);
                    }}
                    className="flex-1 px-3 py-1.5 bg-gray-600 hover:bg-gray-500 text-white text-sm rounded transition-colors"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(star.id, star.name)}
                    className="flex-1 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm rounded transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
