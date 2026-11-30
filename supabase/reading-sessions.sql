-- Sesiones del Modo vela. Ejecutar después de schema.sql.
-- Seguro de repetir: tablas, políticas, grants e índices son idempotentes.
create table if not exists public.reading_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  book_id uuid not null references public.books(id) on delete cascade,
  duration_seconds integer not null check (duration_seconds between 1 and 86400),
  pages_read integer not null default 0 check (pages_read between 0 and 10000),
  created_at timestamptz not null default now()
);

create index if not exists reading_sessions_user_created_idx
  on public.reading_sessions(user_id, created_at desc);
create index if not exists reading_sessions_book_created_idx
  on public.reading_sessions(book_id, created_at desc);

alter table public.reading_sessions enable row level security;
drop policy if exists "ver mis sesiones de lectura" on public.reading_sessions;
create policy "ver mis sesiones de lectura" on public.reading_sessions
  for select to authenticated using (auth.uid() = user_id);
grant select on public.reading_sessions to authenticated;

create or replace function public.record_reading_session(
  p_book_id uuid,
  p_duration_seconds integer,
  p_pages_read integer
) returns public.reading_sessions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_book public.books%rowtype;
  v_session public.reading_sessions%rowtype;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Debes iniciar sesión para guardar una sesión.';
  end if;
  if p_duration_seconds is null or p_duration_seconds not between 1 and 86400 then
    raise exception using errcode = '22023', message = 'La sesión debe durar entre 1 segundo y 24 horas.';
  end if;
  if p_pages_read is null or p_pages_read not between 0 and 10000 then
    raise exception using errcode = '22023', message = 'Las páginas leídas deben ser un entero entre 0 y 10000.';
  end if;

  select b.* into v_book
    from public.books b
    where b.id = p_book_id and b.user_id = v_user_id
    for update;
  if not found then
    raise exception using errcode = '42501', message = 'No se encontró el libro en tu biblioteca.';
  end if;

  if p_pages_read > 0 then
    if v_book.pages is not null and p_pages_read > greatest(0, v_book.pages - coalesce(v_book.current_page, 0)) then
      raise exception using errcode = '22023', message = 'Las páginas indicadas superan las páginas restantes del libro.';
    end if;
    update public.books
      set current_page = coalesce(current_page, 0) + p_pages_read
      where id = p_book_id and user_id = v_user_id;
  end if;

  insert into public.reading_sessions(user_id, book_id, duration_seconds, pages_read)
    values (v_user_id, p_book_id, p_duration_seconds, p_pages_read)
    returning * into v_session;
  return v_session;
end
$$;

revoke all on function public.record_reading_session(uuid, integer, integer) from public;
grant execute on function public.record_reading_session(uuid, integer, integer) to authenticated;
