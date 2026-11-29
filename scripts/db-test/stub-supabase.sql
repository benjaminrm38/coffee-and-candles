-- Imita lo mínimo de Supabase (roles, auth.users, auth.uid) para probar schema.sql en un Postgres normal.
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticator noinherit login password 'test'; exception when duplicate_object then null; end $$;
grant anon, authenticated to authenticator;

create schema auth;
create table auth.users (id uuid primary key default gen_random_uuid(), email text);
-- Igual que Supabase: lee el id del usuario del JWT que PostgREST deja en request.jwt.claims.
create function auth.uid() returns uuid language sql stable as $$
  select coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;

grant usage on schema public to anon, authenticated;
-- Como en los proyectos nuevos de Supabase: las tablas NO reciben permisos automáticos.
alter default privileges in schema public grant execute on functions to anon, authenticated;
