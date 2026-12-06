-- =============================================================================
-- Personal accounting app — public schema snapshot
-- Generated from the live Supabase database by SQL introspection (v8.3).
-- The incremental steps behind it are in supabase/migrations/.
--
-- This file has NO transaction rows, NO stock trades, NO prices, and NO
-- personal amounts. Recurring-item seeds include names and matching rules
-- only; expected_amount and fallback amount ranges are left NULL.
--
-- RLS: the original tables use a single policy named "Owner only". Lookup tables
-- (categories, payment_methods, people) have no user_id column, so the
-- policy is bound to one owner account rather than `auth.uid() = user_id`.
-- The v8 tables (trips, entry_templates, split_members) use "Owner rows".
-- Before you run this file, replace every OWNER_USER_ID with that account's
-- UUID from auth.users (do not commit a real UUID if the repo is public).
--
-- Views are created WITH (security_invoker = true) so they obey the
-- underlying table RLS of the calling user.
-- =============================================================================

-- ---------- extensions used by defaults ----------
-- gen_random_uuid() is provided by pgcrypto / pg_catalog in Supabase.

-- =============================================================================
-- Tables
-- =============================================================================

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  type text not null,
  constraint categories_type_check check ((type = any (array['expense'::text, 'income'::text])))
);

create table public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table public.people (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

-- Trips / projects (v8). A transaction can be tagged to one trip; foreign-currency
-- trips keep the original amount on the transaction.
create table public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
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
create index trips_user_idx on public.trips using btree (user_id, start_date);

-- Ledger rows. Amounts are always positive; the category type (or an
-- advance_type) decides how the row is interpreted. person is free text and
-- is not a foreign key to public.people, so new names can be typed on the fly.
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  date date not null,
  amount numeric not null,
  category text,
  payment_method text,
  person text,
  advance_type text,
  note1 text,
  note2 text,
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  -- v8+ columns (all nullable; older rows stay NULL):
  --   trip_id / orig_amount / orig_currency : trip tag and foreign-currency original
  --   split_group / split_role               : rows created by one split entry ('own' | 'treat')
  --   entry_time                             : time of day
  --   tags                                   : free-form tags (replaces note2 in the app)
  trip_id uuid references public.trips (id) on delete set null,
  split_group uuid,
  split_role text,
  orig_amount numeric,
  orig_currency text,
  entry_time time,
  tags text[],
  constraint transactions_split_role_check check (((split_role is null) or (split_role = any (array['own'::text, 'treat'::text])))),
  constraint transactions_amount_positive_check check ((amount > (0)::numeric)),
  constraint transactions_category_or_advance_check check (((category is not null) or (advance_type is not null))),
  constraint transactions_advance_type_check check (((advance_type is null) or (advance_type = any (array['我代墊'::text, '對方代墊'::text, '對方還我'::text, '我還對方'::text]))))
);

create index transactions_date_idx on public.transactions using btree (date);
create index transactions_person_idx on public.transactions using btree (person);
create index transactions_date_time_idx on public.transactions using btree (date, entry_time);
create index transactions_trip_idx on public.transactions using btree (trip_id) where trip_id is not null;
create index transactions_split_idx on public.transactions using btree (split_group) where split_group is not null;
create index transactions_tags_gin on public.transactions using gin (tags) where tags is not null;

-- Quick-entry templates (v8). Shown as 「常用」 buttons in the entry form.
create table public.entry_templates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label text not null check (length(btrim(label)) > 0),
  type text not null default 'expense' check (type in ('expense','income')),
  category text,
  amount numeric check (amount is null or amount > 0),
  payment_method text,
  note1 text,
  tags text[],
  sort_order integer not null default 100,
  created_at timestamptz not null default now()
);
create index entry_templates_user_idx on public.entry_templates using btree (user_id, sort_order);

-- People who were treated (我請客) in a split group (v8.2). Advance people stay as
-- normal 我代墊 rows in public.transactions; treated people never become advances.
-- The treat money itself is an ordinary 人情往來 expense row in the same split_group.
create table public.split_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  split_group uuid not null,
  person text not null check (length(btrim(person)) > 0),
  kind text not null default 'treat' check (kind in ('treat')),
  amount numeric check (amount is null or amount > 0),
  created_at timestamptz not null default now()
);
create index split_members_group_idx on public.split_members using btree (user_id, split_group);

-- Monthly checklist of recurring income/expense items. Matched in the app
-- against public.transactions (keywords, exclusions, optional category and
-- fallback amount range). When every_n_months > 1, anchor_month must be set
-- (first day of a month in which the item is due).
create table public.recurring_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  type text not null default 'expense',
  category text,
  payment_method text,
  due_day smallint not null,
  every_n_months smallint not null default 1,
  anchor_month date,
  expected_amount numeric(12, 2),
  match_keywords text[] not null default '{}',
  exclude_keywords text[] not null default '{}',
  match_category text,
  fallback_amount_min numeric(12, 2),
  fallback_amount_max numeric(12, 2),
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint recurring_items_name_check check ((length(btrim(name)) > 0)),
  constraint recurring_items_type_check check ((type = any (array['expense'::text, 'income'::text]))),
  constraint recurring_items_due_day_check check (((due_day >= 1) and (due_day <= 31))),
  constraint recurring_items_every_n_months_check check (((every_n_months >= 1) and (every_n_months <= 12))),
  constraint recurring_items_anchor_month_check check (((anchor_month is null) or (extract(day from anchor_month) = (1)::numeric))),
  constraint recurring_items_check check (((every_n_months = 1) or (anchor_month is not null))),
  constraint recurring_items_expected_amount_check check (((expected_amount is null) or (expected_amount > (0)::numeric))),
  constraint recurring_items_fallback_amount_min_check check (((fallback_amount_min is null) or (fallback_amount_min >= (0)::numeric))),
  constraint recurring_items_fallback_amount_max_check check (((fallback_amount_max is null) or (fallback_amount_max >= (0)::numeric))),
  constraint recurring_items_check1 check (((fallback_amount_min is null) or (fallback_amount_max is null) or (fallback_amount_min <= fallback_amount_max)))
);

comment on table public.recurring_items is 'Monthly checklist items; matched against public.transactions in the app.';
comment on column public.recurring_items.anchor_month is 'First day of any month in which the item is due; used when every_n_months > 1.';
comment on column public.recurring_items.fallback_amount_min is 'Fallback: a transaction with empty notes, same category (and payment method if set) and an amount within min..max also counts.';

create index recurring_items_user_sort_idx on public.recurring_items using btree (user_id, sort_order);

-- Stock trades. amount is total cash: buy = paid, sell = received, dividend =
-- cash received. Stock buys are not expenses and dividends are not income;
-- this table is separate from public.transactions.
create table public.stock_trades (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  symbol text not null,
  name text,
  action text not null,
  shares numeric(18, 6),
  price numeric(18, 4),
  fee numeric(14, 2) not null default 0,
  tax numeric(14, 2) not null default 0,
  amount numeric(14, 2) not null,
  is_periodic boolean not null default false,
  note text,
  created_at timestamptz not null default now(),
  constraint stock_trades_symbol_check check ((length(btrim(symbol)) > 0)),
  constraint stock_trades_action_check check ((action = any (array['buy'::text, 'sell'::text, 'dividend'::text]))),
  constraint stock_trades_shares_check check (((shares is null) or (shares > (0)::numeric))),
  constraint stock_trades_price_check check (((price is null) or (price >= (0)::numeric))),
  constraint stock_trades_fee_check check ((fee >= (0)::numeric)),
  constraint stock_trades_tax_check check ((tax >= (0)::numeric)),
  constraint stock_trades_amount_check check ((amount >= (0)::numeric)),
  constraint stock_trades_check check (((action = 'dividend'::text) or ((shares is not null) and (price is not null))))
);

comment on table public.stock_trades is 'Stock trades. amount = total cash: buy = shares*price+fee (paid), sell = shares*price-fee-tax (received), dividend = cash received.';

create index stock_trades_date_idx on public.stock_trades using btree (date);
create index stock_trades_user_symbol_date_idx on public.stock_trades using btree (user_id, symbol, date);

create table public.stock_prices (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  symbol text not null,
  current_price numeric(18, 4) not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, symbol),
  constraint stock_prices_symbol_check check ((length(btrim(symbol)) > 0)),
  constraint stock_prices_current_price_check check ((current_price >= (0)::numeric))
);

comment on table public.stock_prices is 'Manually entered current price per symbol.';

-- =============================================================================
-- Views (security_invoker = true)
-- =============================================================================

-- Monthly income, expense and balance. Advance rows are excluded.
-- Stock trades are not in public.transactions, so they never appear here.
create view public.monthly_summary
  with (security_invoker = true)
  as
  select date_trunc('month'::text, t.date::timestamp with time zone)::date as month,
    coalesce(sum(t.amount) filter (where c.type = 'income'::text), 0::numeric) as income,
    coalesce(sum(t.amount) filter (where c.type = 'expense'::text), 0::numeric) as expense,
    coalesce(sum(t.amount) filter (where c.type = 'income'::text), 0::numeric)
      - coalesce(sum(t.amount) filter (where c.type = 'expense'::text), 0::numeric) as balance
  from transactions t
    left join categories c on c.name = t.category
  where t.advance_type is null
  group by (date_trunc('month'::text, t.date::timestamp with time zone));

-- Running advance balance per person.
-- they_owe_me = 我代墊 − 對方還我; i_owe_them = 對方代墊 − 我還對方;
-- net = they_owe_me − i_owe_them (positive means they still owe you).
create view public.advance_summary
  with (security_invoker = true)
  as
  select person, they_owe_me, i_owe_them, they_owe_me - i_owe_them as net
  from (
    select transactions.person,
      coalesce(sum(transactions.amount) filter (where transactions.advance_type = '我代墊'::text), 0::numeric)
        - coalesce(sum(transactions.amount) filter (where transactions.advance_type = '對方還我'::text), 0::numeric) as they_owe_me,
      coalesce(sum(transactions.amount) filter (where transactions.advance_type = '對方代墊'::text), 0::numeric)
        - coalesce(sum(transactions.amount) filter (where transactions.advance_type = '我還對方'::text), 0::numeric) as i_owe_them
    from transactions
    where transactions.person is not null
    group by transactions.person
  ) advance_totals;

-- Per-symbol holdings. Cost-basis method: moving average (weighted average).
-- Walk each symbol's buys/sells in order (date, created_at, id):
--   buy : shares += n, cost += amount (fees included)
--   sell: cost is reduced by avg * n; realized += proceeds − avg * n
-- Selling more than held is capped at the shares held.
create view public.stock_holdings
  with (security_invoker = true)
  as
  with recursive ordered as (
    select t.user_id, t.symbol, t.action, t.shares, t.amount,
      row_number() over (partition by t.user_id, t.symbol order by t.date, t.created_at, t.id) as rn
    from stock_trades t
    where t.action = any (array['buy'::text, 'sell'::text])
  ), walk as (
    select o.user_id, o.symbol, o.rn,
      case when o.action = 'buy'::text then o.shares else 0::numeric end as shares_after,
      case when o.action = 'buy'::text then o.amount else 0::numeric end as cost_after,
      0::numeric as realized_after
    from ordered o
    where o.rn = 1
    union all
    select o.user_id, o.symbol, o.rn,
      case
        when o.action = 'buy'::text then w.shares_after + o.shares
        else greatest(w.shares_after - o.shares, 0::numeric)
      end,
      case
        when o.action = 'buy'::text then w.cost_after + o.amount
        when w.shares_after <= 0::numeric or (w.shares_after - o.shares) <= 0::numeric then 0::numeric
        else w.cost_after * (w.shares_after - o.shares) / w.shares_after
      end,
      case
        when o.action = 'buy'::text then w.realized_after
        when w.shares_after <= 0::numeric then w.realized_after + o.amount
        else w.realized_after + o.amount - w.cost_after * least(o.shares, w.shares_after) / w.shares_after
      end
    from walk w
      join ordered o on o.user_id = w.user_id and o.symbol = w.symbol and o.rn = (w.rn + 1)
  ), final_state as (
    select distinct on (walk.user_id, walk.symbol)
      walk.user_id, walk.symbol, walk.shares_after, walk.cost_after, walk.realized_after
    from walk
    order by walk.user_id, walk.symbol, walk.rn desc
  ), symbols as (
    select stock_trades.user_id, stock_trades.symbol, count(*) as trade_count,
      (array_agg(stock_trades.name order by stock_trades.date desc, stock_trades.created_at desc)
        filter (where stock_trades.name is not null and btrim(stock_trades.name) <> ''::text))[1] as name,
      coalesce(sum(stock_trades.amount) filter (where stock_trades.action = 'dividend'::text), 0::numeric) as total_dividends
    from stock_trades
    group by stock_trades.user_id, stock_trades.symbol
  )
  select s.user_id, s.symbol, s.name,
    coalesce(f.shares_after, 0::numeric)::numeric(18,6) as shares,
    round(coalesce(f.cost_after, 0::numeric), 2) as total_cost,
    case
      when coalesce(f.shares_after, 0::numeric) > 0::numeric then round(f.cost_after / f.shares_after, 4)
      else null::numeric
    end as avg_cost,
    p.current_price,
    p.updated_at as price_updated_at,
    case when p.current_price is not null then round(coalesce(f.shares_after, 0::numeric) * p.current_price, 2) else null::numeric end as market_value,
    case when p.current_price is not null then round(coalesce(f.shares_after, 0::numeric) * p.current_price - coalesce(f.cost_after, 0::numeric), 2) else null::numeric end as unrealized_pl,
    case
      when p.current_price is not null and coalesce(f.cost_after, 0::numeric) > 0::numeric
        then round((coalesce(f.shares_after, 0::numeric) * p.current_price - f.cost_after) / f.cost_after * 100::numeric, 2)
      else null::numeric
    end as unrealized_pl_pct,
    round(coalesce(f.realized_after, 0::numeric), 2) as realized_pl,
    round(s.total_dividends, 2) as total_dividends,
    s.trade_count
  from symbols s
    left join final_state f on f.user_id = s.user_id and f.symbol = s.symbol
    left join stock_prices p on p.user_id = s.user_id and p.symbol = s.symbol;

comment on view public.stock_holdings is 'Per-symbol holdings. Cost basis method: moving average (fees included in cost; sell fee and tax reduce proceeds).';

-- Money put into investments per month: buys minus sells (cash).
-- Dividends are listed separately and are not income.
create view public.stock_monthly_invested
  with (security_invoker = true)
  as
  select user_id,
    date_trunc('month'::text, date::timestamp with time zone)::date as month,
    coalesce(sum(amount) filter (where action = 'buy'::text), 0::numeric) as buy_amount,
    coalesce(sum(amount) filter (where action = 'sell'::text), 0::numeric) as sell_amount,
    coalesce(sum(amount) filter (where action = 'buy'::text), 0::numeric)
      - coalesce(sum(amount) filter (where action = 'sell'::text), 0::numeric) as net_invested,
    coalesce(sum(amount) filter (where action = 'dividend'::text), 0::numeric) as dividends
  from stock_trades
  group by user_id, (date_trunc('month'::text, date::timestamp with time zone)::date);

-- =============================================================================
-- Row Level Security
-- =============================================================================

alter table public.categories enable row level security;
alter table public.payment_methods enable row level security;
alter table public.people enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_items enable row level security;
alter table public.stock_trades enable row level security;
alter table public.stock_prices enable row level security;
alter table public.trips enable row level security;
alter table public.entry_templates enable row level security;
alter table public.split_members enable row level security;

-- Repeat this policy on every original table. Replace OWNER_USER_ID first.
-- The v8 tables (trips, entry_templates, split_members) use the plain per-row
-- rule `auth.uid() = user_id` under the policy name "Owner rows" (see the end
-- of this section); with a single account both rules give the same access.
create policy "Owner only" on public.categories
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner only" on public.payment_methods
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner only" on public.people
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner only" on public.transactions
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner only" on public.recurring_items
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner only" on public.stock_trades
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner only" on public.stock_prices
  for all to authenticated
  using ((select auth.uid()) = 'OWNER_USER_ID'::uuid)
  with check ((select auth.uid()) = 'OWNER_USER_ID'::uuid);

create policy "Owner rows" on public.trips
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Owner rows" on public.entry_templates
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Owner rows" on public.split_members
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- =============================================================================
-- Grants (anon has no access)
-- =============================================================================

revoke all on public.categories from anon, public;
revoke all on public.payment_methods from anon, public;
revoke all on public.people from anon, public;
revoke all on public.transactions from anon, public;
revoke all on public.recurring_items from anon, public;
revoke all on public.stock_trades from anon, public;
revoke all on public.stock_prices from anon, public;
revoke all on public.trips from anon, public;
revoke all on public.entry_templates from anon, public;
revoke all on public.split_members from anon, public;
revoke all on public.monthly_summary from anon, public;
revoke all on public.advance_summary from anon, public;
revoke all on public.stock_holdings from anon, public;
revoke all on public.stock_monthly_invested from anon, public;

grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.payment_methods to authenticated;
grant select, insert, update, delete on public.people to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
grant select, insert, update, delete on public.recurring_items to authenticated;
grant select, insert, update, delete on public.stock_trades to authenticated;
grant select, insert, update, delete on public.stock_prices to authenticated;
grant select, insert, update, delete on public.trips to authenticated;
grant select, insert, update, delete on public.entry_templates to authenticated;
grant select, insert, update, delete on public.split_members to authenticated;
grant select on public.monthly_summary to authenticated;
grant select on public.advance_summary to authenticated;
grant select on public.stock_holdings to authenticated;
grant select on public.stock_monthly_invested to authenticated;

-- =============================================================================
-- Seed data (lookups and recurring-item definitions only — no amounts)
-- =============================================================================

insert into public.categories (name, type) values
  ('交通', 'expense'),
  ('人情往來', 'expense'),
  ('其他支出', 'expense'),
  ('固定支出', 'expense'),
  ('工作相關', 'expense'),
  ('快樂費', 'expense'),
  ('日常用品', 'expense'),
  ('衣物', 'expense'),
  ('醫療', 'expense'),
  ('食物', 'expense'),
  ('其他收入', 'income'),
  ('薪資', 'income');

insert into public.payment_methods (name) values
  ('現金'),
  ('國泰cube'),
  ('玉山');

-- Recurring checklist items. expected_amount and fallback amounts are omitted
-- on purpose. After running this file, set user_id to the owner account
-- (the default auth.uid() only works when the insert is done as that user).
insert into public.recurring_items (
  name, type, category, payment_method, due_day, every_n_months, anchor_month,
  match_keywords, exclude_keywords, match_category, active, sort_order
) values
  ('房租', 'expense', '固定支出', '現金', 5, 1, null, '{房租}', '{}', null, true, 10),
  ('學貸', 'expense', '固定支出', '現金', 1, 1, null, '{學貸}', '{}', null, true, 20),
  ('薪資', 'income', '薪資', null, 5, 1, null, '{}', '{}', '薪資', true, 30),
  ('租屋補助', 'income', '其他收入', null, 3, 1, null, '{租屋補助}', '{}', null, true, 40),
  ('保險', 'expense', '固定支出', '玉山', 28, 1, null, '{保險}', '{旅平}', null, true, 50),
  ('hachi會員費', 'expense', '快樂費', '國泰cube', 27, 1, null, '{hachi會員費}', '{}', null, true, 60),
  -- 手機費 is due every 2 months. Set anchor_month to the first day of any
  -- due month (for example November) after you insert the row.
  ('手機費', 'expense', '固定支出', '國泰cube', 30, 2, date '2026-11-01', '{手機費}', '{}', null, true, 70),
  ('Grok 訂閱', 'expense', '快樂費', '國泰cube', 15, 1, null, '{grok}', '{VPN,測試}', null, true, 80);
