import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession, hashPassword, verifyPassword } from "@/lib/auth";
import { query } from "@/lib/db";

const schema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(8, "New password must be at least 8 characters"),
});

export async function PUT(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { currentPassword, newPassword } = parsed.data;

  const result = await query<{ password_hash: string }>(
    "SELECT password_hash FROM users WHERE id = $1",
    [session.userId]
  );
  const user = result.rows[0];
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const valid = await verifyPassword(currentPassword, user.password_hash);
  if (!valid) {
    return NextResponse.json(
      { error: "Current password is incorrect" },
      { status: 401 }
    );
  }

  const newHash = await hashPassword(newPassword);
  await query(
    "UPDATE users SET password_hash = $1, updated_at = now() WHERE id = $2",
    [newHash, session.userId]
  );

  await query(
    `INSERT INTO activity_log (user_id, action, description)
     VALUES ($1, 'password_changed', 'Changed account password')`,
    [session.userId]
  );

  return NextResponse.json({ ok: true });
}
