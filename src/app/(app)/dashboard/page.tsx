import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CUSTOMER_STATUS, type CustomerStatus } from "@/lib/constants";
import { StatusBadge } from "@/components/status-badge";
import { formatDate, formatYen } from "@/lib/utils";
import type { Contract, Customer, Task } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();

  const [{ data: customers }, { data: contracts }, { data: tasks }] = await Promise.all([
    supabase.from("customers").select("*"),
    supabase.from("contracts").select("*"),
    supabase.from("tasks").select("*").neq("status", "完了").order("due_date", { ascending: true, nullsFirst: false }).limit(8),
  ]);

  const cs = (customers ?? []) as Customer[];
  const ks = (contracts ?? []) as Contract[];
  const ts = (tasks ?? []) as Task[];

  const byStatus = Object.fromEntries(
    CUSTOMER_STATUS.map((s) => [s, cs.filter((c) => c.status === s).length]),
  ) as Record<CustomerStatus, number>;

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const thisMonthSales = ks
    .filter((k) => {
      const d = k.contract_date ? new Date(k.contract_date) : null;
      return d && d >= monthStart && d < monthEnd;
    })
    .reduce((sum, k) => sum + (k.initial_fee || 0) + (k.remaining_fee || 0), 0);

  const recurringMonthly = ks
    .filter((k) => k.status === "運用中")
    .reduce((sum, k) => sum + (k.monthly_fee || 0), 0);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">ダッシュボード</h1>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="顧客総数" value={cs.length.toString()} />
        <Stat label="商談中" value={byStatus["商談中"].toString()} />
        <Stat label="受注 (累計)" value={byStatus["受注"].toString()} />
        <Stat label="運用中 月額合計" value={formatYen(recurringMonthly)} />
        <Stat label="今月の契約売上" value={formatYen(thisMonthSales)} />
        <Stat label="未接触" value={byStatus["未接触"].toString()} />
        <Stat label="初回DM送付" value={byStatus["初回DM送付"].toString()} />
        <Stat label="返信あり" value={byStatus["返信あり"].toString()} />
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">ステータス別 顧客件数</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
          {CUSTOMER_STATUS.map((s) => (
            <Link
              key={s}
              href={`/customers?status=${encodeURIComponent(s)}`}
              className="flex items-center justify-between border border-[color:var(--border)] rounded px-3 py-2 hover:bg-gray-50"
            >
              <StatusBadge status={s} />
              <span className="font-medium">{byStatus[s]}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold">期限が近いタスク</h2>
          <Link href="/tasks" className="text-sm text-muted hover:underline">
            すべて見る →
          </Link>
        </div>
        {ts.length === 0 ? (
          <p className="text-muted text-sm">未完了タスクはありません</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {ts.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-1 border-b border-[color:var(--border)] last:border-0">
                <span className="badge w-16 text-center">{t.status}</span>
                <span className="flex-1 truncate">{t.title}</span>
                <span className="text-xs text-muted">{formatDate(t.due_date)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-xs text-muted">{label}</div>
      <div className="text-2xl font-semibold mt-1">{value}</div>
    </div>
  );
}
