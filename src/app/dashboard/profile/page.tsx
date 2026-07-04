"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  name: string;
  email: string;
  avatar_url: string | null;
  created_at: string;
}

export default function ProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSuccess, setProfileSuccess] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/profile");
      const data = await res.json();
      setUser(data.user);
      setName(data.user?.name ?? "");
      setEmail(data.user?.email ?? "");
      setLoading(false);
    }
    load();
  }, []);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);
      const res = await fetch("/api/profile/picture", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.user);
        router.refresh();
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(false);
    setProfileSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileError(data.error ?? "Unable to save changes");
        return;
      }
      setUser(data.user);
      setProfileSuccess(true);
      router.refresh();
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSave(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);
    setPasswordSaving(true);
    try {
      const res = await fetch("/api/profile/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPasswordError(data.error ?? "Unable to change password");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPasswordSuccess(true);
    } finally {
      setPasswordSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-muted">Loading profile…</p>;
  }

  return (
    <div className="max-w-2xl">
      <p className="font-mono-tag text-xs text-muted">03 — Profile</p>
      <h1 className="mt-1 text-2xl font-semibold text-ink">Profile settings</h1>

      <div className="mt-6 flex items-center gap-5 rounded-xl border border-line bg-surface p-6">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-accent-soft">
          {user?.avatar_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono-tag text-lg text-accent-ink/60">
              {user?.name?.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <p className="text-sm font-medium text-ink">Profile picture</p>
          <label className="mt-1 inline-block cursor-pointer text-sm font-medium text-accent hover:underline">
            {uploading ? "Uploading…" : "Upload new picture"}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
              disabled={uploading}
            />
          </label>
        </div>
      </div>

      <form
        onSubmit={handleProfileSave}
        className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6"
      >
        <h2 className="text-sm font-semibold text-ink">Account details</h2>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Full name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        {profileError && (
          <p className="rounded-md bg-[color:var(--status-hold-bg)] px-3 py-2 text-sm text-[color:var(--status-hold)]">
            {profileError}
          </p>
        )}
        {profileSuccess && (
          <p className="rounded-md bg-[color:var(--status-completed-bg)] px-3 py-2 text-sm text-[color:var(--status-completed)]">
            Profile updated.
          </p>
        )}
        <button
          type="submit"
          disabled={profileSaving}
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {profileSaving ? "Saving…" : "Save changes"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordSave}
        className="mt-6 space-y-4 rounded-xl border border-line bg-surface p-6"
      >
        <h2 className="text-sm font-semibold text-ink">Change password</h2>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            Current password
          </label>
          <input
            required
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-ink">
            New password
          </label>
          <input
            required
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full rounded-md border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-soft"
          />
        </div>
        {passwordError && (
          <p className="rounded-md bg-[color:var(--status-hold-bg)] px-3 py-2 text-sm text-[color:var(--status-hold)]">
            {passwordError}
          </p>
        )}
        {passwordSuccess && (
          <p className="rounded-md bg-[color:var(--status-completed-bg)] px-3 py-2 text-sm text-[color:var(--status-completed)]">
            Password changed.
          </p>
        )}
        <button
          type="submit"
          disabled={passwordSaving}
          className="rounded-md bg-ink px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          {passwordSaving ? "Updating…" : "Update password"}
        </button>
      </form>
    </div>
  );
}
