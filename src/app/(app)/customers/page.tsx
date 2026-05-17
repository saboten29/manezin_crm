import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/status-badge";
import { CUSTOMER_STATUS, type CustomerStatus } from "@/lib/constants";
import { formatDate } from "@/lib/utils";
import type { Customer } from "@/lib/types";

type SearchParams = { q?: string; status?: string };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const sp = await searchParams;
  const supabase = await createSupabaseServerClient();
  let query = supabase
    .from("customers")
    .select("*")
    .order("updated_at", { ascending: false });
  if (sp.q) {
    query = query.or(
      `name.ilike.%${sp.q}%,municipality.ilike.%${sp.q}%,party_or_affiliation.ilike.%${sp.q}%`,
    );
  }
  if (sp.status && (CUSTOMER_STATUS as readonly string[]).includes(sp.status)) {
    query = query.eq("status", sp.status);
  }
  const { data, error } = await query;
  const customers = (data ?? []) as Customer[];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">顧客一覧</h1>
        <Link href="/customers/new" className="btn btn-primary">
          + 新規顧客
        </Link>
      </div>

      <form className="card flex flex-wrap gap-3 items-end" action="/customers">
        <div className="flex-1 min-w-[200px]">
          <label className="label">検索 (氏名・自治体・所属)</label>
          <input className="input" name="q" defaultValue={sp.q ?? ""} />
        </div>
        <div className="w-44">
          <label className="label">ステータス</label>
          <select className="select" name="status" defaultValue={sp.status ?? ""}>
            <option value="">すべて</option>
            {CUSTOMER_STATUS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <button className="btn btn-secondary">絞り込み</button>
      </form>

      {error && <p className="text-danger text-sm">{error.message}</p>}

      <div className="card p-0 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs text-muted">
            <tr>
              <th className="text-left px-3 py-2">氏名</th>
              <th className="text-left px-3 py-2">自治体</th>
              <th className="text-left px-3 py-2">選挙予定日</th>
              <th className="text-left px-3 py-2">ステータス</th>
              <th className="text-left px-3 py-2">最終更新</th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-muted">
                  顧客がまだ登録されていません
                </td>
              </tr>
            )}
            {customers.map((c) => (
              <tr key={c.id} className="border-t border-[color:var(--border)] hover:bg-gray-50">
                <td className="px-3 py-2">
                  <Link href={`/customers/${c.id}`} className="font-medium hover:underline">
                    {c.name}
                  </Link>
                  {c.party_or_affiliation && (
                    <div className="text-xs text-muted">{c.party_or_affiliation}</div>
                  )}
                </td>
                <td className="px-3 py-2">{c.municipality ?? "—"}</td>
                <td className="px-3 py-2">{formatDate(c.election_date)}</td>
                <td className="px-3 py-2">
                  <StatusBadge status={c.status as CustomerStatus} />
                </td>
                <td className="px-3 py-2 text-muted text-xs">
                  {formatDate(c.updated_at)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
