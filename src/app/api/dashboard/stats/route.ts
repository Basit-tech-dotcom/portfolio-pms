import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const result = await query<{
    total: string;
    planned: string;
    in_progress: string;
    completed: string;
    on_hold: string;
  }>(
    `SELECT
       COUNT(*)::text AS total,
       COUNT(*) FILTER (WHERE status = 'planned')::text AS planned,
       COUNT(*) FILTER (WHERE status = 'in_progress')::text AS in_progress,
       COUNT(*) FILTER (WHERE status = 'completed')::text AS completed,
       COUNT(*) FILTER (WHERE status = 'on_hold')::text AS on_hold
     FROM projects WHERE user_id = $1`,
    [session.userId]
  );

  const row = result.rows[0];
  const stats = {
    total: Number(row?.total ?? 0),
    planned: Number(row?.planned ?? 0),
    inProgress: Number(row?.in_progress ?? 0),
    completed: Number(row?.completed ?? 0),
    onHold: Number(row?.on_hold ?? 0),
  };

  return NextResponse.json({ stats });
}
