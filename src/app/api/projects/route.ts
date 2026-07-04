import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";

const createSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(160),
  description: z.string().max(4000).optional().default(""),
  status: z
    .enum(["planned", "in_progress", "completed", "on_hold"])
    .optional()
    .default("planned"),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const result = await query(
    `SELECT id, title, description, status, image_url, created_at, updated_at
     FROM projects WHERE user_id = $1 ORDER BY updated_at DESC`,
    [session.userId]
  );

  return NextResponse.json({ projects: result.rows });
}

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { title, description, status } = parsed.data;

  const result = await query(
    `INSERT INTO projects (user_id, title, description, status)
     VALUES ($1, $2, $3, $4)
     RETURNING id, title, description, status, image_url, created_at, updated_at`,
    [session.userId, title, description, status]
  );
  const project = result.rows[0];

  await query(
    `INSERT INTO activity_log (user_id, action, description)
     VALUES ($1, 'project_created', $2)`,
    [session.userId, `Created project "${title}"`]
  );

  return NextResponse.json({ project }, { status: 201 });
}
