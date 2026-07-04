import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const result = await query(
    `SELECT id, action, description, created_at
     FROM activity_log WHERE user_id = $1
     ORDER BY created_at DESC LIMIT 10`,
    [session.userId]
  );

  return NextResponse.json({ activity: result.rows });
}
