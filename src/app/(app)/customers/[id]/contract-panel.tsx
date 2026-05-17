"use client";

import { useState, useTransition } from "react";
import {
  CONTRACT_STATUS,
  OPERATION_PLAN,
  OPERATION_PLAN_PRESET,
  PRODUCTION_PLAN,
  PRODUCTION_PLAN_PRESET,
  type OperationPlan,
  type ProductionPlan,
} from "@/lib/constants";
import type { Contract } from "@/lib/types";
import { formatYen } from "@/lib/utils";
import { upsertContract } from "./contract-actions";

export function ContractPanel({
  customerId,
  contract,
}: {
  customerId: string;
  contract: Contract | null;
}) {
  const [editing, setEditing] = useState(!contract);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const [production, setProduction] = useState<ProductionPlan | "">(
    contract?.production_plan ?? "",
  );
  const [operation, setOperation] = useState<OperationPlan | "">(
    contract?.operation_plan ?? "",
  );
  const [initialFee, setInitialFee] = useState<number>(contract?.initial_fee ?? 0);
  const [remainingFee, setRemainingFee] = useState<number>(contract?.remaining_fee ?? 0);
  const [monthlyFee, setMonthlyFee] = useState<number>(contract?.monthly_fee ?? 0);

  function applyProductionPreset(p: ProductionPlan | "") {
    setProduction(p);
    if (p) {
      const preset = PRODUCTION_PLAN_PRESET[p];
      setInitialFee(preset.initial);
      setRemainingFee(preset.remaining);
    }
  }
  function applyOperationPreset(p: OperationPlan | "") {
    setOperation(p);
    if (p) setMonthlyFee(OPERATION_PLAN_PRESET[p]);
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const r = await upsertContract(fd);
      if (r && r.error) setError(r.error);
      else setEditing(false);
    });
  }

  if (!editing && contract) {
    return (
      <div className="card space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">契約情報</h2>
          <button className="btn btn-secondary" onClick={() => setEditing(true)}>
            編集
          </button>
        </div>
        <Row label="制作プラン" value={contract.production_plan} />
        <Row label="運用プラン" value={contract.operation_plan} />
        <Row label="着手金" value={formatYen(contract.initial_fee)} />
        <Row label="残金" value={formatYen(contract.remaining_fee)} />
        <Row label="月額" value={formatYen(contract.monthly_fee)} />
        <Row label="契約日" value={contract.contract_date} />
        <Row label="着手金支払い日" value={contract.kickoff_paid_at} />
        <Row label="残金支払い日" value={contract.final_paid_at} />
        <Row label="ドメイン" value={contract.domain} />
        <Row label="ホスティング" value={contract.hosting_note} />
        <Row label="ステータス" value={contract.status} />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      <input type="hidden" name="customer_id" value={customerId} />
      <h2 className="font-semibold text-sm">{contract ? "契約情報を編集" : "契約情報を登録"}</h2>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">制作プラン</label>
          <select
            className="select"
            name="production_plan"
            value={production}
            onChange={(e) => applyProductionPreset(e.target.value as ProductionPlan | "")}
          >
            <option value="">未選択</option>
            {PRODUCTION_PLAN.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">運用プラン</label>
          <select
            className="select"
            name="operation_plan"
            value={operation}
            onChange={(e) => applyOperationPreset(e.target.value as OperationPlan | "")}
          >
            <option value="">未選択</option>
            {OPERATION_PLAN.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label className="label">着手金 (円)</label>
          <input
            className="input"
            type="number"
            name="initial_fee"
            value={initialFee}
            onChange={(e) => setInitialFee(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">残金 (円)</label>
          <input
            className="input"
            type="number"
            name="remaining_fee"
            value={remainingFee}
            onChange={(e) => setRemainingFee(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">月額 (円)</label>
          <input
            className="input"
            type="number"
            name="monthly_fee"
            value={monthlyFee}
            onChange={(e) => setMonthlyFee(Number(e.target.value))}
          />
        </div>
        <div>
          <label className="label">ステータス</label>
          <select className="select" name="status" defaultValue={contract?.status ?? "契約準備"}>
            {CONTRACT_STATUS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div>
          <label className="label">契約日</label>
          <input className="input" type="date" name="contract_date" defaultValue={contract?.contract_date ?? ""} />
        </div>
        <div>
          <label className="label">着手金支払い日</label>
          <input className="input" type="date" name="kickoff_paid_at" defaultValue={contract?.kickoff_paid_at ?? ""} />
        </div>
        <div>
          <label className="label">残金支払い日</label>
          <input className="input" type="date" name="final_paid_at" defaultValue={contract?.final_paid_at ?? ""} />
        </div>
        <div>
          <label className="label">ドメイン</label>
          <input className="input" name="domain" defaultValue={contract?.domain ?? ""} />
        </div>
        <div className="col-span-2">
          <label className="label">ホスティングメモ</label>
          <input className="input" name="hosting_note" defaultValue={contract?.hosting_note ?? ""} />
        </div>
      </div>

      {error && <p className="text-sm text-danger">{error}</p>}

      <div className="flex justify-end gap-2">
        {contract && (
          <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>
            キャンセル
          </button>
        )}
        <button className="btn btn-primary" disabled={pending}>
          {pending ? "保存中..." : "保存"}
        </button>
      </div>
    </form>
  );
}

function Row({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] gap-3 items-baseline">
      <div className="text-xs text-muted">{label}</div>
      <div>{value ?? <span className="text-muted">—</span>}</div>
    </div>
  );
}
