import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const result = await query(
    `SELECT id, message, is_read, created_at
     FROM notifications WHERE user_id = $1
     ORDER BY created_at DESC LIMIT 20`,
    [session.userId]
  );

  return NextResponse.json({ notifications: result.rows });
}

export async function PUT(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const id = body?.id as string | undefined;
  if (!id) {
    return NextResponse.json({ error: "Notification id required" }, { status: 400 });
  }

  await query(
    "UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2",
    [id, session.userId]
  );

  return NextResponse.json({ ok: true });
}
