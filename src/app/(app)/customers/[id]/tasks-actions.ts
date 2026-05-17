"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { taskSchema } from "@/lib/schemas";

function fdToObj(fd: FormData) {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) o[k] = v;
  return o;
}

export async function createTask(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const parsed = taskSchema.safeParse(fdToObj(formData));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  const d = parsed.data;
  const { error } = await supabase.from("tasks").insert({
    user_id: user.id,
    customer_id: d.customer_id ?? null,
    phase: d.phase ?? null,
    title: d.title,
    detail: d.detail,
    due_date: d.due_date,
    status: d.status,
    completed_at: d.status === "完了" ? new Date().toISOString() : null,
  });
  if (error) return { error: error.message };
  if (d.customer_id) revalidatePath(`/customers/${d.customer_id}`);
  revalidatePath("/tasks");
}

export async function setTaskStatus(id: string, status: string, customerId: string | null) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      status,
      completed_at: status === "完了" ? new Date().toISOString() : null,
    })
    .eq("id", id);
  if (error) return { error: error.message };
  if (customerId) revalidatePath(`/customers/${customerId}`);
  revalidatePath("/tasks");
}

export async function deleteTask(id: string, customerId: string | null) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) return { error: error.message };
  if (customerId) revalidatePath(`/customers/${customerId}`);
  revalidatePath("/tasks");
}
