import Link from "next/link";
import StatusTag, { ProjectStatus } from "@/components/StatusTag";

export interface Project {
  id: string;
  title: string;
  description: string | null;
  status: ProjectStatus;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export default function ProjectCard({
  project,
  onDelete,
}: {
  project: Project;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="group overflow-hidden rounded-xl border border-line bg-surface transition-shadow hover:shadow-sm">
      <div className="aspect-[16/9] w-full overflow-hidden bg-accent-soft">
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
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-medium text-ink line-clamp-1">{project.title}</h3>
          <StatusTag status={project.status} />
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">
          {project.description || "No description yet."}
        </p>
        <div className="mt-4 flex items-center justify-between">
          <Link
            href={`/dashboard/projects/${project.id}`}
            className="text-sm font-medium text-accent hover:underline"
          >
            Edit project
          </Link>
          <button
            onClick={() => onDelete(project.id)}
            className="text-sm text-muted hover:text-[color:var(--status-hold)]"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}
