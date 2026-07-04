"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StatCard from "@/components/StatCard";

interface Stats {
  total: number;
  planned: number;
  inProgress: number;
  completed: number;
  onHold: number;
}

interface ActivityEntry {
  id: string;
  action: string;
  description: string;
  created_at: string;
}

interface Notification {
  id: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [statsRes, activityRes, notifRes] = await Promise.all([
        fetch("/api/dashboard/stats"),
        fetch("/api/dashboard/activity"),
        fetch("/api/dashboard/notifications"),
      ]);
      const [statsData, activityData, notifData] = await Promise.all([
        statsRes.json(),
        activityRes.json(),
        notifRes.json(),
      ]);
      setStats(statsData.stats ?? null);
      setActivity(activityData.activity ?? []);
      setNotifications(notifData.notifications ?? []);
      setLoading(false);
    }
    load();
  }, []);

  async function markRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    await fetch("/api/dashboard/notifications", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  return (
    <div>
      <div className="flex items-end justify-between">
        <div>
          <p className="font-mono-tag text-xs text-muted">01 — Overview</p>
          <h1 className="mt-1 text-2xl font-semibold text-ink">Dashboard</h1>
        </div>
        <Link
          href="/dashboard/projects"
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          View projects
        </Link>
      </div>

      <section className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Total projects" value={loading ? "–" : stats?.total ?? 0} />
        <StatCard
          label="In progress"
          value={loading ? "–" : stats?.inProgress ?? 0}
          accent="var(--status-progress)"
        />
        <StatCard
          label="Completed"
          value={loading ? "–" : stats?.completed ?? 0}
          accent="var(--status-completed)"
        />
        <StatCard
          label="On hold"
          value={loading ? "–" : stats?.onHold ?? 0}
          accent="var(--status-hold)"
        />
      </section>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <h2 className="font-mono-tag text-xs uppercase tracking-wide text-muted">
            Recent activity
          </h2>
          <div className="mt-3 rounded-xl border border-line bg-surface">
            {loading ? (
              <p className="px-5 py-6 text-sm text-muted">Loading…</p>
            ) : activity.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">
                Nothing yet — activity shows up here as you work on projects.
              </p>
            ) : (
              <ul className="divide-y divide-line">
                {activity.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-sm text-ink">{entry.description}</span>
                    <span className="font-mono-tag shrink-0 pl-4 text-xs text-muted">
                      {timeAgo(entry.created_at)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="lg:col-span-2">
          <h2 className="font-mono-tag text-xs uppercase tracking-wide text-muted">
            Notifications
          </h2>
          <div className="mt-3 rounded-xl border border-line bg-surface">
            {loading ? (
              <p className="px-5 py-6 text-sm text-muted">Loading…</p>
            ) : notifications.length === 0 ? (
              <p className="px-5 py-6 text-sm text-muted">You&apos;re all caught up.</p>
            ) : (
              <ul className="divide-y divide-line">
                {notifications.map((n) => (
                  <li key={n.id} className="flex items-start gap-3 px-5 py-3.5">
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: n.is_read ? "var(--line)" : "var(--accent)",
                      }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-ink">{n.message}</p>
                      <p className="font-mono-tag mt-0.5 text-xs text-muted">
                        {timeAgo(n.created_at)}
                      </p>
                    </div>
                    {!n.is_read && (
                      <button
                        onClick={() => markRead(n.id)}
                        className="shrink-0 text-xs font-medium text-accent hover:underline"
                      >
                        Mark read
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
