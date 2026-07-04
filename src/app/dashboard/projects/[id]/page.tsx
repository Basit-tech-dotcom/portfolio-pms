"use client";

import { useEffect, useRef, useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { STATUS_OPTIONS } from "@/components/StatusTag";
import type { Project } from "@/components/ProjectCard";

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [project, setProject] = useState<Project | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("planned");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/projects/${id}`);
      if (res.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      const data = await res.json();
      const p: Project = data.project;
      setProject(p);
      setTitle(p.title);
      setDescription(p.description ?? "");
      setStatus(p.status);
      setLoading(false);
    }
    load();
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, status }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to save changes");
        return;
      }
      setProject(data.project);
    } finally {
      setSaving(false);
    }
  }

  async function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch(`/api/projects/${id}/image`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Unable to upload image");
        return;
      }
      setProject(data.project);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this project? This cannot be undone.")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    router.push("/dashboard/projects");
  }

  if (loading) {
    return <p className="text-sm text-muted">Loading project…</p>;
  }

  if (notFound || !project) {
    return (
      <div>
        <p className="text-sm text-muted">Project not found.</p>
        <Link href="/dashboard/projects" className="mt-2 inline-block text-sm text-accent hover:underline">
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      <Link
        href="/dashboard/projects"
        className="font-mono-tag text-xs text-muted hover:text-accent"
      >
        ← Back to projects
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-ink">Edit project</h1>

      <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="aspect-[16/6] w-full bg-accent-soft">
          {project.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={project.image_url}
              alt={project.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <span className="font-mono-tag text-xs text-accent-ink/60">No image</span>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between px-5 py-3">
          <span className="text-sm text-muted">Project image</span>
          <label className="cursor-pointer text-sm font-medium text-accent hover:underline">
            {uploading ? "Uploading…" : "Upload image"}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleImageChange}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      <form onSubmit={handleSave} className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {error && (
          <p className="rounded-md bg-[color:var(--status-hold-bg)] px-3 py-2 text-sm text-[color:var(--status-hold)]">
            {error}
          </p>
        )}
        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            disabled={saving}
            className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="text-sm text-muted hover:text-[color:var(--status-hold)]"
          >
            Delete project
          </button>
        </div>
      </form>
    </div>
  );
}
