-- ============================================================
-- manezin スキーマ (HP制作事業向け顧客管理)
-- ============================================================
-- 全テーブルに user_id を持たせ、RLS で本人のみアクセス可とする。
-- 列挙値はチェック制約で表現し、将来の追加に備えて柔軟に扱う。
-- ============================================================

create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- customers : 顧客
-- ------------------------------------------------------------
create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  kana text,
  party_or_affiliation text,
  municipality text,
  election_type text,
  election_date date,
  phone text,
  email text,
  address text,
  sns jsonb not null default '{}'::jsonb,
  existing_site_url text,
  source text,
  status text not null default '未接触'
    check (status in ('未接触','初回DM送付','返信あり','商談中','受注','失注','完了')),
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists customers_user_id_idx on public.customers(user_id);
create index if not exists customers_status_idx on public.customers(status);

-- ------------------------------------------------------------
-- contacts : 接触履歴
-- ------------------------------------------------------------
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete cascade,
  contacted_at timestamptz not null default now(),
  channel text not null
    check (channel in ('X','Instagram','Facebook','LINE','メール','打合せ','電話','その他')),
  direction text not null default '送信'
    check (direction in ('送信','受信')),
  summary text,
  next_action text,
  next_action_due date,
  created_at timestamptz not null default now()
);

create index if not exists contacts_customer_id_idx on public.contacts(customer_id);
create index if not exists contacts_user_id_idx on public.contacts(user_id);

-- ------------------------------------------------------------
-- contracts : 契約・請求
-- ------------------------------------------------------------
create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid not null unique references public.customers(id) on delete cascade,
  production_plan text
    check (production_plan in ('Light','Standard','Premium')),
  operation_plan text
    check (operation_plan in ('なし','Essential','Pro')),
  initial_fee integer not null default 0,
  remaining_fee integer not null default 0,
  monthly_fee integer not null default 0,
  contract_date date,
  kickoff_paid_at date,
  final_paid_at date,
  domain text,
  hosting_note text,
  status text not null default '契約準備'
    check (status in ('契約準備','制作中','公開済','運用中','終了')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists contracts_customer_id_idx on public.contracts(customer_id);
create index if not exists contracts_user_id_idx on public.contracts(user_id);

-- ------------------------------------------------------------
-- tasks : 制作タスク
-- ------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  customer_id uuid references public.customers(id) on delete cascade,
  phase text
    check (phase in ('ヒアリング','デザイン','実装','確認','公開','運用')),
  title text not null,
  detail text,
  due_date date,
  status text not null default '未着手'
    check (status in ('未着手','進行中','完了','保留')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tasks_customer_id_idx on public.tasks(customer_id);
create index if not exists tasks_user_id_idx on public.tasks(user_id);
create index if not exists tasks_due_date_idx on public.tasks(due_date);

-- ------------------------------------------------------------
-- updated_at 自動更新トリガ
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at before update on public.customers
  for each row execute function public.set_updated_at();

drop trigger if exists contracts_updated_at on public.contracts;
create trigger contracts_updated_at before update on public.contracts
  for each row execute function public.set_updated_at();

drop trigger if exists tasks_updated_at on public.tasks;
create trigger tasks_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- RLS
-- ------------------------------------------------------------
alter table public.customers enable row level security;
alter table public.contacts  enable row level security;
alter table public.contracts enable row level security;
alter table public.tasks     enable row level security;

do $$
declare
  t text;
begin
  foreach t in array array['customers','contacts','contracts','tasks']
  loop
    execute format('drop policy if exists %I_select on public.%I', t, t);
    execute format('drop policy if exists %I_insert on public.%I', t, t);
    execute format('drop policy if exists %I_update on public.%I', t, t);
    execute format('drop policy if exists %I_delete on public.%I', t, t);

    execute format('create policy %I_select on public.%I for select using (auth.uid() = user_id)', t, t);
    execute format('create policy %I_insert on public.%I for insert with check (auth.uid() = user_id)', t, t);
    execute format('create policy %I_update on public.%I for update using (auth.uid() = user_id) with check (auth.uid() = user_id)', t, t);
    execute format('create policy %I_delete on public.%I for delete using (auth.uid() = user_id)', t, t);
  end loop;
end $$;
