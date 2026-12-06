# Migrations

Files here are named `<version>_<name>.sql` and match the versions applied to the Supabase project (`supabase_migrations`). They are all additive: new tables, new nullable columns and new indexes. Nothing existing was altered, so older app versions keep working.

The first five migrations (create_expense_tracking … create_stock_tracking) predate this folder; their final result is captured in [`../schema.sql`](../schema.sql), which is the full current schema.

| Version | Name | What it adds |
| --- | --- | --- |
| 20261205183043 | preview_v8_trips_budgets_templates_split | `trips`, `entry_templates`, and nullable columns `trip_id`, `split_group`, `orig_amount`, `orig_currency` on `transactions` (the temporary `category_budgets` table of this step was dropped again in v8.1) |
| 20261206051058 | preview_v8_1_entry_time_drop_budgets | `transactions.entry_time` (time of day); drops the empty `category_budgets` table |
| 20261206061832 | preview_v8_2_tags_split_members | `tags text[]` on `transactions` and `entry_templates`; `split_members` table |
| 20261206061950 | preview_v8_2_split_role | `transactions.split_role` ('own' or 'treat') |

v8.3 changed only the front end; it has no migration.
