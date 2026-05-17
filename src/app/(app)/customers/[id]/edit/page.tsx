import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CustomerForm } from "../../customer-form";
import { updateCustomer } from "../../actions";
import type { Customer } from "@/lib/types";

export default async function EditCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("customers")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const action = updateCustomer.bind(null, id);

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold">顧客を編集</h1>
      <CustomerForm initial={data as Customer} action={action} submitLabel="保存" />
    </div>
  );
}
