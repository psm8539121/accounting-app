-- Preview v8 (applied 2026-12-06 via Supabase MCP apply_migration "preview_v8_trips_budgets_templates_split").
-- Additive only: new tables + new nullable columns. Existing columns, rows and policies are untouched,
-- so the live app (repo root) keeps working exactly as before.

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  start_date date,
  end_date date,
  currency text not null default 'TWD' check (currency ~ '^[A-Z]{3}$'),
  fx_rate numeric check (fx_rate is null or fx_rate > 0),
  budget numeric check (budget is null or budget > 0),
  note text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  check (start_date is null or end_date is null or start_date <= end_date)
);
create index if not exists trips_user_idx on public.trips (user_id, start_date);

create table if not exists public.category_budgets (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  category text not null check (length(btrim(category)) > 0),
  monthly_amount numeric not null check (monthly_amount > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, category)
);

create table if not exists public.entry_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  label text not null check (length(btrim(label)) > 0),
  type text not null default 'expense' check (type in ('expense','income')),
  category text,
  amount numeric check (amount is null or amount > 0),
  payment_method text,
  note1 text,
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);
create index if not exists entry_templates_user_idx on public.entry_templates (user_id, sort_order);

alter table public.transactions add column if not exists trip_id uuid references public.trips(id) on delete set null;
alter table public.transactions add column if not exists split_group uuid;
alter table public.transactions add column if not exists orig_amount numeric check (orig_amount is null or orig_amount > 0);
alter table public.transactions add column if not exists orig_currency text check (orig_currency is null or orig_currency ~ '^[A-Z]{3}$');
create index if not exists transactions_trip_idx on public.transactions (trip_id) where trip_id is not null;
create index if not exists transactions_split_idx on public.transactions (split_group) where split_group is not null;

alter table public.trips enable row level security;
alter table public.category_budgets enable row level security;
alter table public.entry_templates enable row level security;

create policy "Owner rows" on public.trips for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Owner rows" on public.category_budgets for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Owner rows" on public.entry_templates for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

revoke all on public.trips, public.category_budgets, public.entry_templates from anon, public;
grant select, insert, update, delete on public.trips, public.category_budgets, public.entry_templates to authenticated;
