-- Safe to run on existing installations after supabase/schema.sql.
-- Trigger functions need EXECUTE only when their triggers are created; clients do
-- not need direct RPC access to call these functions.
alter function public.touch_updated_at() set search_path = pg_catalog;
alter function public.check_entry_owner() set search_path = pg_catalog;
alter function public.handle_new_user() set search_path = pg_catalog;
alter function public.delete_my_account() set search_path = pg_catalog;

revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.check_entry_owner() from public, anon, authenticated;
revoke all on function public.handle_new_user() from public, anon, authenticated;
