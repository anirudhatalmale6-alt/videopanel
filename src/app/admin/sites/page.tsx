"use client";

import { useEffect, useState, FormEvent } from "react";

interface Site {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  url: string | null;
  createdAt: string;
}

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add form
  const [showForm, setShowForm] = useState(false);
  const [formName, setFormName] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formLogo, setFormLogo] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Edit
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [editName, setEditName] = useState("");
  const [editUrl, setEditUrl] = useState("");
  const [editLogo, setEditLogo] = useState<File | null>(null);

  async function fetchSites() {
    try {
      const res = await fetch("/api/admin/sites");
      const data = await res.json();
      if (Array.isArray(data)) {
        setSites(data);
      }
    } catch {
      setError("Failed to load sites");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchSites();
  }, []);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    if (!formName.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("name", formName.trim());
      if (formUrl.trim()) fd.append("url", formUrl.trim());
      if (formLogo) fd.append("logo", formLogo);

      const res = await fetch("/api/admin/sites", {
        method: "POST",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to add site");
        return;
      }

      setFormName("");
      setFormUrl("");
      setFormLogo(null);
      setShowForm(false);
      await fetchSites();
    } catch {
      setError("Failed to add site");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editingSite || !editName.trim()) return;
    setSubmitting(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("name", editName.trim());
      fd.append("url", editUrl.trim());
      if (editLogo) fd.append("logo", editLogo);

      const res = await fetch(`/api/admin/sites/${editingSite.id}`, {
        method: "PUT",
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to update site");
        return;
      }

      setEditingSite(null);
      setEditName("");
      setEditUrl("");
      setEditLogo(null);
      await fetchSites();
    } catch {
      setError("Failed to update site");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Are you sure you want to delete "${name}"?`)) return;
    setError("");

    try {
      const res = await fetch(`/api/admin/sites/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to delete site");
        return;
      }

      await fetchSites();
    } catch {
      setError("Failed to delete site");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-400">Loading sites...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Sites</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditingSite(null);
          }}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          {showForm ? "Cancel" : "Add Site"}
        </button>
      </div>

      {error && (
        <div className="bg-red-900/50 border border-red-600 text-red-300 px-4 py-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {/* Add Site Form */}
      {showForm && (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Site</h2>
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
                placeholder="Site name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                URL
              </label>
              <input
                type="url"
                value={formUrl}
                onChange={(e) => setFormUrl(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Logo
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFormLogo(e.target.files?.[0] || null)}
                className="w-full text-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-700 file:text-gray-300 hover:file:bg-gray-600"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
            >
              {submitting ? "Adding..." : "Add Site"}
            </button>
          </form>
        </div>
      )}

      {/* Edit Site Form */}
      {editingSite && (
        <div className="bg-gray-800 rounded-lg border border-blue-600 p-6 mb-6">
          <h2 className="text-lg font-semibold text-white mb-4">
            Edit Site: {editingSite.name}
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
                URL
              </label>
              <input
                type="url"
                value={editUrl}
                onChange={(e) => setEditUrl(e.target.value)}
                className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">
                Logo (leave empty to keep current)
              </label>
              {editingSite.logo && (
                <div className="mb-2">
                  <img
                    src={editingSite.logo}
                    alt={editingSite.name}
                    className="w-16 h-16 rounded-lg object-contain bg-gray-700 p-1"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setEditLogo(e.target.files?.[0] || null)}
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
                  setEditingSite(null);
                  setEditName("");
                  setEditUrl("");
                  setEditLogo(null);
                }}
                className="px-6 py-2 bg-gray-600 hover:bg-gray-500 text-white font-medium rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Sites Table */}
      {sites.length === 0 ? (
        <div className="bg-gray-800 rounded-lg border border-gray-700 p-8 text-center text-gray-400">
          No sites yet. Add one above.
        </div>
      ) : (
        <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                  Logo
                </th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                  URL
                </th>
                <th className="text-left px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                  Created
                </th>
                <th className="text-right px-6 py-3 text-sm font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {sites.map((site) => (
                <tr key={site.id} className="hover:bg-gray-750">
                  <td className="px-6 py-4">
                    <div className="w-10 h-10 bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center">
                      {site.logo ? (
                        <img
                          src={site.logo}
                          alt={site.name}
                          className="w-full h-full object-contain p-1"
                        />
                      ) : (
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
                            d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
                          />
                        </svg>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-white font-medium">
                    {site.name}
                  </td>
                  <td className="px-6 py-4">
                    {site.url ? (
                      <a
                        href={site.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 text-sm truncate block max-w-xs"
                      >
                        {site.url}
                      </a>
                    ) : (
                      <span className="text-gray-500 text-sm">--</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-400 text-sm">
                    {new Date(site.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingSite(site);
                          setEditName(site.name);
                          setEditUrl(site.url || "");
                          setEditLogo(null);
                          setShowForm(false);
                        }}
                        className="px-3 py-1 bg-gray-600 hover:bg-gray-500 text-white text-sm rounded transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(site.id, site.name)}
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
      )}
    </div>
  );
}
