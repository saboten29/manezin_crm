"use client";

import { useState, useTransition } from "react";
import { CONTACT_CHANNEL, CONTACT_DIRECTION } from "@/lib/constants";
import type { Contact } from "@/lib/types";
import { formatDate, formatDateTime } from "@/lib/utils";
import { createContact, deleteContact } from "./contacts-actions";

function nowLocalInput() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

export function ContactsPanel({
  customerId,
  contacts,
}: {
  customerId: string;
  contacts: Contact[];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const r = await createContact(fd);
      if (r && r.error) setError(r.error);
      else {
        (e.target as HTMLFormElement).reset();
        setOpen(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className="btn btn-primary" onClick={() => setOpen((v) => !v)}>
          {open ? "閉じる" : "+ 接触履歴を追加"}
        </button>
      </div>

      {open && (
        <form onSubmit={onSubmit} className="card space-y-3">
          <input type="hidden" name="customer_id" value={customerId} />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">日時 *</label>
              <input
                className="input"
                type="datetime-local"
                name="contacted_at"
                defaultValue={nowLocalInput()}
                required
              />
            </div>
            <div>
              <label className="label">チャネル</label>
              <select className="select" name="channel" defaultValue="X">
                {CONTACT_CHANNEL.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">方向</label>
              <select className="select" name="direction" defaultValue="送信">
                {CONTACT_DIRECTION.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">次アクション期限</label>
              <input className="input" type="date" name="next_action_due" />
            </div>
            <div className="col-span-2">
              <label className="label">内容・要旨</label>
              <textarea className="textarea" name="summary" />
            </div>
            <div className="col-span-2">
              <label className="label">次のアクション</label>
              <input className="input" name="next_action" />
            </div>
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end">
            <button className="btn btn-primary" disabled={pending}>
              {pending ? "保存中..." : "登録"}
            </button>
          </div>
        </form>
      )}

      {contacts.length === 0 ? (
        <div className="card text-muted text-sm text-center py-8">
          接触履歴がまだありません
        </div>
      ) : (
        <ul className="space-y-2">
          {contacts.map((c) => (
            <li key={c.id} className="card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-muted">
                    <span>{formatDateTime(c.contacted_at)}</span>
                    <span className="badge">{c.channel}</span>
                    <span className="badge">{c.direction}</span>
                  </div>
                  {c.summary && (
                    <p className="mt-2 text-sm whitespace-pre-wrap">{c.summary}</p>
                  )}
                  {c.next_action && (
                    <p className="mt-2 text-xs">
                      <span className="text-muted">次: </span>
                      {c.next_action}
                      {c.next_action_due && ` (${formatDate(c.next_action_due)})`}
                    </p>
                  )}
                </div>
                <DeleteBtn id={c.id} customerId={customerId} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DeleteBtn({ id, customerId }: { id: string; customerId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      className="btn btn-danger text-xs"
      disabled={pending}
      onClick={() => {
        if (!confirm("削除しますか？")) return;
        startTransition(async () => {
          await deleteContact(id, customerId);
        });
      }}
    >
      削除
    </button>
  );
}
