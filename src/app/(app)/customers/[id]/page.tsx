import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/status-badge";
import type { Contact, Contract, Customer, Task } from "@/lib/types";
import type { CustomerStatus } from "@/lib/constants";
import { deleteCustomer } from "../actions";
import { ContactsPanel } from "./contacts-panel";
import { ContractPanel } from "./contract-panel";
import { TasksPanel } from "./tasks-panel";
import { Tabs } from "./tabs";
import { formatDate } from "@/lib/utils";

export default async function CustomerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab = "overview" } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const { data: customer } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!customer) notFound();

  const [{ data: contacts }, { data: contract }, { data: tasks }] = await Promise.all([
    supabase.from("contacts").select("*").eq("customer_id", id).order("contacted_at", { ascending: false }),
    supabase.from("contracts").select("*").eq("customer_id", id).maybeSingle(),
    supabase.from("tasks").select("*").eq("customer_id", id).order("due_date", { ascending: true, nullsFirst: false }),
  ]);

  const c = customer as Customer;

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold">{c.name}</h1>
            <StatusBadge status={c.status as CustomerStatus} />
          </div>
          {c.party_or_affiliation && (
            <p className="text-sm text-muted mt-1">{c.party_or_affiliation}</p>
          )}
        </div>
        <div className="flex gap-2">
          <Link href={`/customers/${id}/edit`} className="btn btn-secondary">
            編集
          </Link>
          <form
            action={async () => {
              "use server";
              await deleteCustomer(id);
            }}
          >
            <button
              className="btn btn-danger"
              type="submit"
            >
              削除
            </button>
          </form>
        </div>
      </div>

      <Tabs current={tab} customerId={id} />

      {tab === "overview" && <OverviewPanel customer={c} />}
      {tab === "contacts" && (
        <ContactsPanel customerId={id} contacts={(contacts ?? []) as Contact[]} />
      )}
      {tab === "contract" && (
        <ContractPanel customerId={id} contract={(contract ?? null) as Contract | null} />
      )}
      {tab === "tasks" && (
        <TasksPanel customerId={id} tasks={(tasks ?? []) as Task[]} />
      )}
    </div>
  );
}

function OverviewPanel({ customer: c }: { customer: Customer }) {
  return (
    <div className="card space-y-3 text-sm">
      <Row label="自治体" value={c.municipality} />
      <Row label="選挙種別" value={c.election_type} />
      <Row label="選挙予定日" value={formatDate(c.election_date)} />
      <Row label="電話" value={c.phone} />
      <Row label="メール" value={c.email} />
      <Row label="住所" value={c.address} />
      <Row label="既存サイトURL" value={c.existing_site_url} link />
      <Row label="流入経路" value={c.source} />
      <Row label="SNS" value={Object.entries(c.sns ?? {})
        .map(([k, v]) => `${k}: ${v}`)
        .join(" / ") || null} />
      {c.note && (
        <div>
          <div className="label">メモ</div>
          <p className="whitespace-pre-wrap">{c.note}</p>
        </div>
      )}
    </div>
  );
}

function Row({ label, value, link }: { label: string; value: string | null | undefined; link?: boolean }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3 items-baseline">
      <div className="text-xs text-muted">{label}</div>
      <div>
        {value
          ? link
            ? <a href={value} target="_blank" rel="noreferrer" className="underline">{value}</a>
            : value
          : <span className="text-muted">—</span>}
      </div>
    </div>
  );
}
