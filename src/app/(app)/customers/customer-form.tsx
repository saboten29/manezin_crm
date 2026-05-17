"use client";

import { useState } from "react";
import { CUSTOMER_STATUS } from "@/lib/constants";
import type { Customer } from "@/lib/types";

type Props = {
  initial?: Partial<Customer>;
  action: (formData: FormData) => Promise<{ error?: string } | void>;
  submitLabel: string;
};

export function CustomerForm({ initial, action, submitLabel }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await action(fd);
    setPending(false);
    if (result && "error" in result && result.error) setError(result.error);
  }

  const sns = initial?.sns ?? {};

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="card space-y-4">
        <h2 className="font-semibold text-sm">基本情報</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="氏名 *">
            <input className="input" name="name" defaultValue={initial?.name ?? ""} required />
          </Field>
          <Field label="ふりがな">
            <input className="input" name="kana" defaultValue={initial?.kana ?? ""} />
          </Field>
          <Field label="政党・所属">
            <input className="input" name="party_or_affiliation" defaultValue={initial?.party_or_affiliation ?? ""} />
          </Field>
          <Field label="ステータス">
            <select className="select" name="status" defaultValue={initial?.status ?? "未接触"}>
              {CUSTOMER_STATUS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </Field>
          <Field label="自治体">
            <input className="input" name="municipality" defaultValue={initial?.municipality ?? ""} />
          </Field>
          <Field label="選挙種別">
            <input className="input" name="election_type" placeholder="市議会議員 等" defaultValue={initial?.election_type ?? ""} />
          </Field>
          <Field label="選挙予定日">
            <input className="input" type="date" name="election_date" defaultValue={initial?.election_date ?? ""} />
          </Field>
          <Field label="流入経路">
            <input className="input" name="source" placeholder="DM / 紹介 / 自社サイト 等" defaultValue={initial?.source ?? ""} />
          </Field>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold text-sm">連絡先</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="電話">
            <input className="input" name="phone" defaultValue={initial?.phone ?? ""} />
          </Field>
          <Field label="メール">
            <input className="input" type="email" name="email" defaultValue={initial?.email ?? ""} />
          </Field>
          <Field label="住所" full>
            <input className="input" name="address" defaultValue={initial?.address ?? ""} />
          </Field>
          <Field label="既存サイトURL" full>
            <input className="input" name="existing_site_url" defaultValue={initial?.existing_site_url ?? ""} />
          </Field>
        </div>
      </section>

      <section className="card space-y-4">
        <h2 className="font-semibold text-sm">SNSアカウント</h2>
        <div className="grid grid-cols-2 gap-4">
          <Field label="X (Twitter)">
            <input className="input" name="sns_x" defaultValue={sns.x ?? ""} />
          </Field>
          <Field label="Instagram">
            <input className="input" name="sns_instagram" defaultValue={sns.instagram ?? ""} />
          </Field>
          <Field label="Facebook">
            <input className="input" name="sns_facebook" defaultValue={sns.facebook ?? ""} />
          </Field>
          <Field label="YouTube">
            <input className="input" name="sns_youtube" defaultValue={sns.youtube ?? ""} />
          </Field>
          <Field label="LINE">
            <input className="input" name="sns_line" defaultValue={sns.line ?? ""} />
          </Field>
        </div>
      </section>

      <section className="card space-y-2">
        <h2 className="font-semibold text-sm">メモ</h2>
        <textarea className="textarea" name="note" defaultValue={initial?.note ?? ""} />
      </section>

      {error && <p className="text-danger text-sm">{error}</p>}

      <div className="flex justify-end gap-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "保存中..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  full,
  children,
}: {
  label: string;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={full ? "col-span-2" : ""}>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}
