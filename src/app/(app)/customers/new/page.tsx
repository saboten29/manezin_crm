import { CustomerForm } from "../customer-form";
import { createCustomer } from "../actions";

export default function NewCustomerPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <h1 className="text-xl font-semibold">新規顧客</h1>
      <CustomerForm action={createCustomer} submitLabel="登録" />
    </div>
  );
}
