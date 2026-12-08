-- Endurecimiento de funciones de trigger.
-- Ejecutar después de supabase/moderation.sql.
-- YA APLICADO en el proyecto de Supabase. No volver a ejecutar.

-- Fija search_path vacío en funciones de trigger que no lo tenían.
alter function public.check_entry_owner() set search_path = '';
alter function public.touch_updated_at() set search_path = '';

-- El trigger de moderación no debe poder invocarse como RPC por ningún rol de la API.
-- Los triggers siguen funcionando: el permiso solo se comprueba al crearlos.
revoke execute on function public.protect_profile_moderation_fields() from public, anon, authenticated;
