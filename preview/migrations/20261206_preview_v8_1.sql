-- Preview v8.1 (applied via Supabase MCP apply_migration "preview_v8_1_entry_time_drop_budgets").
-- Additive: nullable time-of-day for each record. Old rows stay NULL; the live app never sets it.
alter table public.transactions add column if not exists entry_time time;
create index if not exists transactions_date_time_idx on public.transactions (date, entry_time);
-- category_budgets existed for the preview only, had 0 rows, and the budget feature was removed.
drop table if exists public.category_budgets;
