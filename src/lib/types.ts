import type {
  ContactChannel,
  ContactDirection,
  ContractStatus,
  CustomerStatus,
  OperationPlan,
  ProductionPlan,
  TaskPhase,
  TaskStatus,
} from "./constants";

export type Customer = {
  id: string;
  user_id: string;
  name: string;
  kana: string | null;
  party_or_affiliation: string | null;
  municipality: string | null;
  election_type: string | null;
  election_date: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  sns: {
    x?: string;
    instagram?: string;
    facebook?: string;
    youtube?: string;
    line?: string;
  };
  existing_site_url: string | null;
  source: string | null;
  status: CustomerStatus;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type Contact = {
  id: string;
  user_id: string;
  customer_id: string;
  contacted_at: string;
  channel: ContactChannel;
  direction: ContactDirection;
  summary: string | null;
  next_action: string | null;
  next_action_due: string | null;
  created_at: string;
};

export type Contract = {
  id: string;
  user_id: string;
  customer_id: string;
  production_plan: ProductionPlan | null;
  operation_plan: OperationPlan | null;
  initial_fee: number;
  remaining_fee: number;
  monthly_fee: number;
  contract_date: string | null;
  kickoff_paid_at: string | null;
  final_paid_at: string | null;
  domain: string | null;
  hosting_note: string | null;
  status: ContractStatus;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  user_id: string;
  customer_id: string | null;
  phase: TaskPhase | null;
  title: string;
  detail: string | null;
  due_date: string | null;
  status: TaskStatus;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};
