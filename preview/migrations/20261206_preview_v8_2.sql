-- Preview v8.2 (applied 2026-12-06 via Supabase MCP apply_migration "preview_v8_2_tags_split_members").
-- Additive only. Existing columns, rows and policies are untouched, so the live app keeps working.
--
-- 1) tags: nullable text[] on transactions and entry_templates (note2 stays for live-app compatibility).
-- 2) split_members: who was treated (我請客) in a split group, with an optional amount.
--    Advance people stay as normal 我代墊 rows in transactions (so settle keeps working);
--    treated people never become advances. The priced/unpriced treat money itself is a normal
--    expense row (category 人情往來) in the same split_group, so monthly totals count it.

alter table public.transactions add column if not exists tags text[];
alter table public.entry_templates add column if not exists tags text[];
create index if not exists transactions_tags_gin on public.transactions using gin (tags) where tags is not null;

create table if not exists public.split_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  split_group uuid not null,
  person text not null check (length(btrim(person)) > 0),
  kind text not null default 'treat' check (kind in ('treat')),
  amount numeric check (amount is null or amount > 0),
  created_at timestamptz not null default now()
);
create index if not exists split_members_group_idx on public.split_members (user_id, split_group);

alter table public.split_members enable row level security;
create policy "Owner rows" on public.split_members for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
revoke all on public.split_members from anon, public;
grant select, insert, update, delete on public.split_members to authenticated;

-- Applied separately as "preview_v8_2_split_role":
-- marks which expense row of a split group is my own share ('own') and which one is the 人情 (treat) expense ('treat').
alter table public.transactions add column if not exists split_role text check (split_role is null or split_role in ('own','treat'));
