import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TASK_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Customer, Task } from "@/lib/types";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const sp = await searchParams;
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("tasks")
    .select("*, customer:customers(id,name)")
    .order("due_date", { ascending: true, nullsFirst: false });

  if (sp.status && (TASK_STATUS as readonly string[]).includes(sp.status)) {
    query = query.eq("status", sp.status);
  } else {
    query = query.neq("status", "完了");
  }
  const { data } = await query;
  const rows = (data ?? []) as (Task & { customer: Pick<Customer, "id" | "name"> | null })[];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">タスク</h1>
      </div>

      <form className="card flex gap-3 items-end" action="/tasks">
        <div className="w-44">
          <label className="label">ステータス</label>
          <select className="select" name="status" defaultValue={sp.status ?? ""}>
            <option value="">未完了のみ</option>
            {TASK_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <button className="btn btn-secondary">絞り込み</button>
      </form>

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-muted">
            <tr>
              <th className="text-left px-3 py-2 w-24">ステータス</th>
              <th className="text-left px-3 py-2">タイトル</th>
              <th className="text-left px-3 py-2 w-32">顧客</th>
              <th className="text-left px-3 py-2 w-24">フェーズ</th>
              <th className="text-left px-3 py-2 w-28">期限</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="text-center text-muted py-8">
                  該当するタスクはありません
                </td>
              </tr>
            )}
            {rows.map((t) => (
              <tr key={t.id} className="border-t border-[color:var(--border)]">
                <td className="px-3 py-2"><span className="badge">{t.status}</span></td>
                <td className="px-3 py-2">{t.title}</td>
                <td className="px-3 py-2 text-xs">
                  {t.customer ? (
                    <Link href={`/customers/${t.customer.id}?tab=tasks`} className="hover:underline">
                      {t.customer.name}
                    </Link>
                  ) : <span className="text-muted">—</span>}
                </td>
                <td className="px-3 py-2 text-xs">{t.phase ?? "—"}</td>
                <td className="px-3 py-2 text-xs">{formatDate(t.due_date)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
