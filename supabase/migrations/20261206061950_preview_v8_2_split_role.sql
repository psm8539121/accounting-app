-- v8.2 (applied 2026-12-06 via Supabase MCP apply_migration "preview_v8_2_split_role").
-- Additive only: marks which expense row of a split group is my own share ('own')
-- and which one is the 人情往來 (treat) expense ('treat').
alter table public.transactions add column if not exists split_role text check (split_role is null or split_role in ('own','treat'));
