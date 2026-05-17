"use client";

import { useState, useTransition } from "react";
import { TASK_PHASE, TASK_STATUS } from "@/lib/constants";
import type { Task } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { createTask, deleteTask, setTaskStatus } from "./tasks-actions";

export function TasksPanel({
  customerId,
  tasks,
}: {
  customerId: string;
  tasks: Task[];
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const r = await createTask(fd);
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
          {open ? "閉じる" : "+ タスクを追加"}
        </button>
      </div>
      {open && (
        <form onSubmit={onSubmit} className="card space-y-3">
          <input type="hidden" name="customer_id" value={customerId} />
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">タイトル *</label>
              <input className="input" name="title" required />
            </div>
            <div>
              <label className="label">フェーズ</label>
              <select className="select" name="phase" defaultValue="">
                <option value="">未指定</option>
                {TASK_PHASE.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">期限</label>
              <input className="input" type="date" name="due_date" />
            </div>
            <div>
              <label className="label">ステータス</label>
              <select className="select" name="status" defaultValue="未着手">
                {TASK_STATUS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">詳細</label>
              <textarea className="textarea" name="detail" />
            </div>
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end">
            <button className="btn btn-primary" disabled={pending}>登録</button>
          </div>
        </form>
      )}

      {tasks.length === 0 ? (
        <div className="card text-center text-muted text-sm py-8">
          タスクがまだありません
        </div>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <TaskRow key={t.id} task={t} customerId={customerId} />
          ))}
        </ul>
      )}
    </div>
  );
}

function TaskRow({ task, customerId }: { task: Task; customerId: string | null }) {
  const [pending, startTransition] = useTransition();
  return (
    <li className="card flex items-start gap-3">
      <select
        className="select w-28"
        value={task.status}
        onChange={(e) => {
          const next = e.target.value;
          startTransition(async () => {
            await setTaskStatus(task.id, next, customerId);
          });
        }}
        disabled={pending}
      >
        {TASK_STATUS.map((s) => <option key={s}>{s}</option>)}
      </select>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium">{task.title}</span>
          {task.phase && <span className="badge">{task.phase}</span>}
          {task.due_date && (
            <span className="text-xs text-muted">期限: {formatDate(task.due_date)}</span>
          )}
        </div>
        {task.detail && (
          <p className="text-sm text-muted mt-1 whitespace-pre-wrap">{task.detail}</p>
        )}
      </div>
      <button
        className="btn btn-danger text-xs"
        disabled={pending}
        onClick={() => {
          if (!confirm("削除しますか？")) return;
          startTransition(async () => {
            await deleteTask(task.id, customerId);
          });
        }}
      >
        削除
      </button>
    </li>
  );
}
