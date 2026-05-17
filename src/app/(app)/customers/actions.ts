"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { customerSchema } from "@/lib/schemas";

function pickFromFormData(formData: FormData) {
  const obj: Record<string, unknown> = {};
  for (const [k, v] of formData.entries()) obj[k] = v;
  return obj;
}

function buildSnsObject(d: Record<string, unknown>) {
  const sns: Record<string, string> = {};
  for (const key of ["x", "instagram", "facebook", "youtube", "line"] as const) {
    const v = d[`sns_${key}`];
    if (typeof v === "string" && v.trim()) sns[key] = v.trim();
  }
  return sns;
}

export async function createCustomer(formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = customerSchema.safeParse(pickFromFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  }
  const d = parsed.data;
  const { data, error } = await supabase
    .from("customers")
    .insert({
      user_id: user.id,
      name: d.name,
      kana: d.kana,
      party_or_affiliation: d.party_or_affiliation,
      municipality: d.municipality,
      election_type: d.election_type,
      election_date: d.election_date,
      phone: d.phone,
      email: d.email,
      address: d.address,
      existing_site_url: d.existing_site_url,
      source: d.source,
      status: d.status,
      note: d.note,
      sns: buildSnsObject(d as Record<string, unknown>),
    })
    .select("id")
    .single();
  if (error) return { error: error.message };
  revalidatePath("/customers");
  redirect(`/customers/${data.id}`);
}

export async function updateCustomer(id: string, formData: FormData) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const parsed = customerSchema.safeParse(pickFromFormData(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues.map((i) => i.message).join(", ") };
  }
  const d = parsed.data;
  const { error } = await supabase
    .from("customers")
    .update({
      name: d.name,
      kana: d.kana,
      party_or_affiliation: d.party_or_affiliation,
      municipality: d.municipality,
      election_type: d.election_type,
      election_date: d.election_date,
      phone: d.phone,
      email: d.email,
      address: d.address,
      existing_site_url: d.existing_site_url,
      source: d.source,
      status: d.status,
      note: d.note,
      sns: buildSnsObject(d as Record<string, unknown>),
    })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/customers");
  revalidatePath(`/customers/${id}`);
  redirect(`/customers/${id}`);
}

export async function deleteCustomer(id: string) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("customers").delete().eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/customers");
  redirect("/customers");
}
