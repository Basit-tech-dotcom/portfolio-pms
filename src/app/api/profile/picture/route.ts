import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { saveUploadedImage, deleteUploadedImage } from "@/lib/uploads";

export async function POST(req: NextRequest) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("avatar");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  const current = await query<{ avatar_url: string | null }>(
    "SELECT avatar_url FROM users WHERE id = $1",
    [session.userId]
  );

  try {
    const avatarUrl = await saveUploadedImage(file, "avatars");
    await deleteUploadedImage(current.rows[0]?.avatar_url);

    const result = await query(
      `UPDATE users SET avatar_url = $1, updated_at = now()
       WHERE id = $2
       RETURNING id, name, email, avatar_url, created_at`,
      [avatarUrl, session.userId]
    );

    await query(
      `INSERT INTO activity_log (user_id, action, description)
       VALUES ($1, 'avatar_updated', 'Updated profile picture')`,
      [session.userId]
    );

    return NextResponse.json({ user: result.rows[0] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
