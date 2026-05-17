import type { CustomerStatus } from "@/lib/constants";

const COLOR: Record<CustomerStatus, string> = {
  未接触: "bg-gray-100 text-gray-700 border-gray-200",
  初回DM送付: "bg-blue-50 text-blue-700 border-blue-200",
  返信あり: "bg-cyan-50 text-cyan-700 border-cyan-200",
  商談中: "bg-amber-50 text-amber-700 border-amber-200",
  受注: "bg-emerald-50 text-emerald-700 border-emerald-200",
  失注: "bg-rose-50 text-rose-700 border-rose-200",
  完了: "bg-violet-50 text-violet-700 border-violet-200",
};

export function StatusBadge({ status }: { status: CustomerStatus }) {
  return (
    <span
      className={`badge ${COLOR[status]}`}
      style={{ borderWidth: 1 }}
    >
      {status}
    </span>
  );
}
