import { NextRequest, NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { saveUploadedImage, deleteUploadedImage } from "@/lib/uploads";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }
  const { id } = await params;

  const existing = await query<{ id: string; image_url: string | null }>(
    "SELECT id, image_url FROM projects WHERE id = $1 AND user_id = $2",
    [id, session.userId]
  );
  const project = existing.rows[0];
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const formData = await req.formData();
  const file = formData.get("image");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  try {
    const imageUrl = await saveUploadedImage(file, "projects");
    await deleteUploadedImage(project.image_url);

    const result = await query(
      `UPDATE projects SET image_url = $1, updated_at = now()
       WHERE id = $2 AND user_id = $3
       RETURNING id, title, description, status, image_url, created_at, updated_at`,
      [imageUrl, id, session.userId]
    );

    return NextResponse.json({ project: result.rows[0] });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
