import Link from "next/link";

const TABS = [
  { key: "overview", label: "基本情報" },
  { key: "contacts", label: "接触履歴" },
  { key: "contract", label: "契約" },
  { key: "tasks", label: "タスク" },
];

export function Tabs({ current, customerId }: { current: string; customerId: string }) {
  return (
    <div className="border-b border-[color:var(--border)] flex gap-1 text-sm">
      {TABS.map((t) => {
        const active = t.key === current;
        return (
          <Link
            key={t.key}
            href={`/customers/${customerId}?tab=${t.key}`}
            className={`px-3 py-2 -mb-px border-b-2 ${
              active
                ? "border-[color:var(--primary)] font-medium text-foreground"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
}
