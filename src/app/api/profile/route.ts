import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(120),
  email: z.string().email("Enter a valid email address"),
});

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const result = await query(
    "SELECT id, name, email, avatar_url, created_at FROM users WHERE id = $1",
    [session.userId]
  );
  const user = result.rows[0];
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ user });
}

export async function PUT(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }
  const { name, email } = parsed.data;

  const emailTaken = await query(
    "SELECT id FROM users WHERE email = $1 AND id <> $2",
    [email.toLowerCase(), session.userId]
  );
  if (emailTaken.rows.length > 0) {
    return NextResponse.json(
      { error: "That email is already in use" },
      { status: 409 }
    );
  }

  const result = await query(
    `UPDATE users SET name = $1, email = $2, updated_at = now()
     WHERE id = $3
     RETURNING id, name, email, avatar_url, created_at`,
    [name, email.toLowerCase(), session.userId]
  );

  await query(
    `INSERT INTO activity_log (user_id, action, description)
     VALUES ($1, 'profile_updated', 'Updated profile information')`,
    [session.userId]
  );

  return NextResponse.json({ user: result.rows[0] });
}
