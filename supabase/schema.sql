-- =====================================================================
-- Marginalia · esquema de base de datos para Supabase (Postgres)
-- Cómo usarlo: Supabase → SQL Editor → pegar todo → Run.
-- Es idempotente en lo posible: puedes volver a ejecutarlo en un proyecto nuevo.
-- =====================================================================

-- ---------- Tipos ----------
do $$ begin
  create type reading_status as enum ('quiero_leer', 'leyendo', 'leido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type entry_kind as enum ('nota', 'cita', 'resena', 'diario');
exception when duplicate_object then null; end $$;

do $$ begin
  create type entry_visibility as enum ('privada', 'publica');
exception when duplicate_object then null; end $$;

-- ---------- Tablas ----------
create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text not null unique
               check (username ~ '^[a-z0-9_]{3,24}$'),
  display_name text not null default '' check (char_length(display_name) <= 60),
  bio          text not null default '' check (char_length(bio) <= 280),
  reading_goal smallint check (reading_goal is null or reading_goal between 1 and 1000),
  created_at   timestamptz not null default now()
);

create table if not exists public.books (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  ol_key      text,                                   -- clave de Open Library, p. ej. /works/OL45804W
  title       text not null check (char_length(title) between 1 and 300),
  authors     text[] not null default '{}',
  cover_url   text,
  year        int,
  pages       int check (pages is null or pages > 0),
  current_page int check (current_page is null or current_page > 0),
  status      reading_status not null default 'quiero_leer',
  rating      smallint check (rating is null or rating between 1 and 5),
  started_at  date,
  finished_at date,
  created_at  timestamptz not null default now(),
  unique (user_id, ol_key)                            -- no duplicar el mismo libro en tu biblioteca
);

create table if not exists public.entries (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  book_id    uuid not null references public.books (id) on delete cascade,
  kind       entry_kind not null default 'nota',
  body       text not null check (char_length(body) between 1 and 10000),
  page       int check (page is null or page > 0),
  visibility entry_visibility not null default 'privada',   -- por defecto, todo es privado
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Si ya tenías una versión anterior del esquema, estas líneas añaden las columnas nuevas sin perder datos.
alter table public.profiles add column if not exists reading_goal  smallint
  check (reading_goal is null or reading_goal between 1 and 1000);
alter table public.books    add column if not exists current_page int
  check (current_page is null or current_page > 0);

create index if not exists books_user_status_idx  on public.books (user_id, status);
create index if not exists entries_book_idx       on public.entries (book_id, created_at desc);
create index if not exists entries_public_idx     on public.entries (user_id, created_at desc)
  where visibility = 'publica';

-- ---------- Triggers ----------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists entries_touch on public.entries;
create trigger entries_touch before update on public.entries
  for each row execute function public.touch_updated_at();

-- Un libro solo puede recibir entradas de su propietario (evita colar entradas en libros ajenos).
create or replace function public.check_entry_owner() returns trigger
language plpgsql as $$
begin
  if not exists (select 1 from public.books b where b.id = new.book_id and b.user_id = new.user_id) then
    raise exception 'El libro no pertenece a este usuario';
  end if;
  return new;
end $$;

drop trigger if exists entries_owner_check on public.entries;
create trigger entries_owner_check before insert or update on public.entries
  for each row execute function public.check_entry_owner();

-- Al registrarse un usuario se crea su perfil con un nombre de usuario único.
-- Si por casualidad el nombre ya existe, se reintenta con otro sufijo.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  base_name text;
  candidate text;
  attempts  int := 0;
begin
  base_name := regexp_replace(lower(split_part(new.email, '@', 1)), '[^a-z0-9_]+', '_', 'g');
  base_name := left(trim(both '_' from base_name), 16);
  if char_length(base_name) < 3 then base_name := 'lector'; end if;

  loop
    candidate := base_name || '_' || substr(md5(random()::text), 1, 6);   -- máx. 23 caracteres
    begin
      insert into public.profiles (id, username, display_name)
      values (new.id, candidate, split_part(new.email, '@', 1));
      exit;
    exception when unique_violation then
      attempts := attempts + 1;
      if attempts >= 5 then raise; end if;
    end;
  end loop;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Seguridad a nivel de fila (RLS) ----------
alter table public.profiles enable row level security;
alter table public.books    enable row level security;
alter table public.entries  enable row level security;

-- Perfiles: cualquiera puede ver el nombre público; solo tú editas el tuyo.
drop policy if exists "perfiles visibles"   on public.profiles;
drop policy if exists "editar mi perfil"    on public.profiles;
create policy "perfiles visibles" on public.profiles for select using (true);
create policy "editar mi perfil"  on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- Libros: privados, salvo los que tienen alguna entrada pública (para poder mostrarlos en el perfil).
drop policy if exists "mis libros"            on public.books;
drop policy if exists "libros con publicas"   on public.books;
create policy "mis libros" on public.books for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "libros con publicas" on public.books for select
  using (exists (
    select 1 from public.entries e
    where e.book_id = books.id and e.visibility = 'publica'
  ));

-- Entradas: el propietario hace todo. Las públicas las ve cualquiera (solo lectura).
drop policy if exists "mis entradas"        on public.entries;
drop policy if exists "entradas publicas"   on public.entries;
create policy "mis entradas" on public.entries for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "entradas publicas" on public.entries for select
  using (visibility = 'publica');

-- ---------- Vista pública ----------
-- Une entradas públicas con su libro y su autor para pintar el perfil con una sola consulta.
-- security_invoker = true: la vista respeta las políticas RLS de quien consulta, así que
-- nunca puede mostrar más de lo que ya permiten las políticas de arriba (requiere Postgres 15+,
-- que es lo que usa Supabase). No expone correos ni entradas privadas.
create or replace view public.public_entries
with (security_invoker = true) as
  select
    e.id,
    e.book_id,
    e.kind,
    e.body,
    e.page,
    e.created_at,
    b.title      as book_title,
    b.authors    as book_authors,
    b.cover_url  as book_cover_url,
    p.username,
    p.display_name
  from public.entries e
  join public.books    b on b.id = e.book_id
  join public.profiles p on p.id = e.user_id
  where e.visibility = 'publica';


-- ---------- Borrar mi cuenta ----------
-- El usuario no puede borrarse a sí mismo desde el cliente, así que lo hace esta función
-- (security definer) y solo sobre su propio id. El borrado en cascada elimina perfil, libros y entradas.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then
    raise exception 'No hay sesión iniciada';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------- Permisos de la API (grants) ----------
-- Supabase ya no da acceso automático a las tablas nuevas: hay que concederlo de forma explícita.
-- Primero se retira todo y luego se concede solo lo mínimo; las políticas RLS de arriba deciden
-- después qué filas puede tocar cada uno. Es seguro ejecutarlo en proyectos antiguos y nuevos.
revoke all on table public.profiles, public.books, public.entries, public.public_entries from anon, authenticated;

grant select on public.profiles       to anon, authenticated;
grant update on public.profiles       to authenticated;

grant select on public.books          to anon, authenticated;   -- anon solo verá libros con entradas públicas (RLS)
grant insert, update, delete on public.books   to authenticated;

grant select on public.entries        to anon, authenticated;   -- anon solo verá las públicas (RLS)
grant insert, update, delete on public.entries to authenticated;

grant select on public.public_entries to anon, authenticated;
