"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { contractSchema } from "@/lib/schemas";

function fdToObj(fd: FormData) {
  const o: Record<string, unknown> = {};
  for (const [k, v] of fd.entries()) o[k] = v;
  return o;
}

export async function upsertContract(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = contractSchema.safeParse(fdToObj(formData));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  const d = parsed.data;

  const { error } = await supabase
    .from("contracts")
    .upsert(
      {
        user_id: user.id,
        customer_id: d.customer_id,
        production_plan: d.production_plan ?? null,
        operation_plan: d.operation_plan ?? null,
        initial_fee: d.initial_fee,
        remaining_fee: d.remaining_fee,
        monthly_fee: d.monthly_fee,
        contract_date: d.contract_date,
        kickoff_paid_at: d.kickoff_paid_at,
        final_paid_at: d.final_paid_at,
        domain: d.domain,
        hosting_note: d.hosting_note,
        status: d.status,
      },
      { onConflict: "customer_id" },
    );
  if (error) return { error: error.message };
  revalidatePath(`/customers/${d.customer_id}`);
}
