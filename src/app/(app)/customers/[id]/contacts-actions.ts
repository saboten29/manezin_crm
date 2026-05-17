"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contactSchema } from "@/lib/schemas";

function fdToObj(fd: FormData) {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) o[k] = v;
  return o;
}

export async function createContact(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = contactSchema.safeParse(fdToObj(formData));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  const d = parsed.data;
  const { error } = await supabase.from("contacts").insert({
    user_id: user.id,
    customer_id: d.customer_id,
    contacted_at: d.contacted_at,
    channel: d.channel,
    direction: d.direction,
    summary: d.summary,
    next_action: d.next_action,
    next_action_due: d.next_action_due,
  });
  if (error) return { error: error.message };
  revalidatePath(`/customers/${d.customer_id}`);
}

export async function deleteContact(id: string, customerId: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath(`/customers/${customerId}`);
}
