import { z } from "zod";
import {
  CONTACT_CHANNEL,
  CONTACT_DIRECTION,
  CONTRACT_STATUS,
  CUSTOMER_STATUS,
  OPERATION_PLAN,
  PRODUCTION_PLAN,
  TASK_PHASE,
  TASK_STATUS,
} from "./constants";

const emptyToNull = (v: unknown) =>
  typeof v === "string" && v.trim() === "" ? null : v;

const optStr = z.preprocess(emptyToNull, z.string().nullable().optional());
const optDate = z.preprocess(emptyToNull, z.string().nullable().optional());
const optInt = z.preprocess(
  (v) => (v === "" || v == null ? 0 : Number(v)),
  z.number().int().nonnegative(),
);

export const customerSchema = z.object({
  name: z.string().min(1, "氏名は必須です"),
  kana: optStr,
  party_or_affiliation: optStr,
  municipality: optStr,
  election_type: optStr,
  election_date: optDate,
  phone: optStr,
  email: optStr,
  address: optStr,
  existing_site_url: optStr,
  source: optStr,
  status: z.enum(CUSTOMER_STATUS),
  note: optStr,
  sns_x: optStr,
  sns_instagram: optStr,
  sns_facebook: optStr,
  sns_youtube: optStr,
  sns_line: optStr,
});
export type CustomerInput = z.infer<typeof customerSchema>;

export const contactSchema = z.object({
  customer_id: z.string().uuid(),
  contacted_at: z.string().min(1, "日時は必須です"),
  channel: z.enum(CONTACT_CHANNEL),
  direction: z.enum(CONTACT_DIRECTION),
  summary: optStr,
  next_action: optStr,
  next_action_due: optDate,
});
export type ContactInput = z.infer<typeof contactSchema>;

export const contractSchema = z.object({
  customer_id: z.string().uuid(),
  production_plan: z.preprocess(
    emptyToNull,
    z.enum(PRODUCTION_PLAN).nullable().optional(),
  ),
  operation_plan: z.preprocess(
    emptyToNull,
    z.enum(OPERATION_PLAN).nullable().optional(),
  ),
  initial_fee: optInt,
  remaining_fee: optInt,
  monthly_fee: optInt,
  contract_date: optDate,
  kickoff_paid_at: optDate,
  final_paid_at: optDate,
  domain: optStr,
  hosting_note: optStr,
  status: z.enum(CONTRACT_STATUS),
});
export type ContractInput = z.infer<typeof contractSchema>;

export const taskSchema = z.object({
  customer_id: z.preprocess(emptyToNull, z.string().uuid().nullable().optional()),
  phase: z.preprocess(emptyToNull, z.enum(TASK_PHASE).nullable().optional()),
  title: z.string().min(1, "タイトルは必須です"),
  detail: optStr,
  due_date: optDate,
  status: z.enum(TASK_STATUS),
});
export type TaskInput = z.infer<typeof taskSchema>;
