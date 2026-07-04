import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { deleteUploadedImage } from "@/lib/uploads";

const updateSchema = z.object({
  title: z.string().min(2).max(160).optional(),
  description: z.string().max(4000).optional(),
  status: z.enum(["planned", "in_progress", "completed", "on_hold"]).optional(),
});

async function getOwnedProject(id: string, userId: string) {
  const result = await query(
    `SELECT id, title, description, status, image_url, created_at, updated_at
     FROM projects WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return result.rows[0] ?? null;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { id } = await params;
  const project = await getOwnedProject(id, session.userId);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }
  return NextResponse.json({ project });
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { id } = await params;

  const existing = await getOwnedProject(id, session.userId);
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { title, description, status } = parsed.data;

  const result = await query(
    `UPDATE projects SET
       title = COALESCE($1, title),
       description = COALESCE($2, description),
       status = COALESCE($3, status),
       updated_at = now()
     WHERE id = $4 AND user_id = $5
     RETURNING id, title, description, status, image_url, created_at, updated_at`,
    [title, description, status, id, session.userId]
  );
  const project = result.rows[0];

  await query(
    `INSERT INTO activity_log (user_id, action, description)
     VALUES ($1, 'project_updated', $2)`,
    [session.userId, `Updated project "${project.title}"`]
  );

  return NextResponse.json({ project });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { id } = await params;

  const existing = await getOwnedProject(id, session.userId);
  if (!existing) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  await query("DELETE FROM projects WHERE id = $1 AND user_id = $2", [
    id,
    session.userId,
  ]);
  await deleteUploadedImage(existing.image_url as string | null);

  await query(
    `INSERT INTO activity_log (user_id, action, description)
     VALUES ($1, 'project_deleted', $2)`,
    [session.userId, `Deleted project "${existing.title}"`]
  );

  return NextResponse.json({ ok: true });
}
