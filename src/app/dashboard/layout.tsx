import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";
import { query } from "@/lib/db";
import Sidebar from "@/components/Sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login");
  }

  const result = await query<{
    name: string;
    avatar_url: string | null;
  }>("SELECT name, avatar_url FROM users WHERE id = $1", [session.userId]);

  const user = result.rows[0];
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar userName={user.name} avatarUrl={user.avatar_url} />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-5xl px-8 py-10">{children}</div>
      </main>
    </div>
  );
}
