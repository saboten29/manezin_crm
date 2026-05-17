import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 shrink-0 border-r border-[color:var(--border)] bg-white p-4 flex flex-col">
        <div className="font-semibold text-base mb-6">manezin</div>
        <nav className="flex flex-col gap-1 text-sm">
          <Link className="px-2 py-1.5 rounded hover:bg-gray-100" href="/dashboard">
            ダッシュボード
          </Link>
          <Link className="px-2 py-1.5 rounded hover:bg-gray-100" href="/customers">
            顧客一覧
          </Link>
          <Link className="px-2 py-1.5 rounded hover:bg-gray-100" href="/tasks">
            タスク
          </Link>
        </nav>
        <div className="mt-auto pt-4 border-t border-[color:var(--border)] text-xs text-muted">
          <div className="mb-2 truncate">{user?.email}</div>
          <LogoutButton />
        </div>
      </aside>
      <main className="flex-1 min-w-0 p-6">{children}</main>
    </div>
  );
}
