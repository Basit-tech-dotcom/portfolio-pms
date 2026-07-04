export type ProjectStatus = "planned" | "in_progress" | "completed" | "on_hold";

const STATUS_META: Record<
  ProjectStatus,
  { label: string; fg: string; bg: string }
> = {
  planned: { label: "Planned", fg: "var(--status-planned)", bg: "var(--status-planned-bg)" },
  in_progress: {
    label: "In progress",
    fg: "var(--status-progress)",
    bg: "var(--status-progress-bg)",
  },
  completed: {
    label: "Completed",
    fg: "var(--status-completed)",
    bg: "var(--status-completed-bg)",
  },
  on_hold: { label: "On hold", fg: "var(--status-hold)", bg: "var(--status-hold-bg)" },
};

export default function StatusTag({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status] ?? STATUS_META.planned;
  return (
    <span
      className="font-mono-tag inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium tracking-wide uppercase"
      style={{ color: meta.fg, backgroundColor: meta.bg }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: meta.fg }}
      />
      {meta.label}
    </span>
  );
}

export const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: "planned", label: "Planned" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "on_hold", label: "On hold" },
];
