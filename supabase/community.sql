-- The Society: clubes de lectura, mensajes privados y encuentros literarios.
-- Ejecutar después de schema.sql y social.sql en Supabase SQL Editor.
create table if not exists public.reading_clubs (
 id uuid primary key default gen_random_uuid(), owner_id uuid not null references public.profiles(id) on delete cascade,
 owner_name text not null default 'Lector', name text not null check (char_length(name) between 2 and 70),
 description text not null default '' check (char_length(description) <= 360), created_at timestamptz not null default now()
);
create table if not exists public.club_members (
 club_id uuid not null references public.reading_clubs(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade, joined_at timestamptz not null default now(),
 primary key (club_id,user_id)
);
create table if not exists public.direct_messages (
 id uuid primary key default gen_random_uuid(), sender_id uuid not null references public.profiles(id) on delete cascade,
 recipient_id uuid not null references public.profiles(id) on delete cascade, recipient_username text not null,
 sender_name text not null default 'Lector', body text not null check (char_length(body) between 1 and 1000),
 created_at timestamptz not null default now(), check (sender_id <> recipient_id)
);
create table if not exists public.literary_events (
 id uuid primary key default gen_random_uuid(), creator_id uuid not null references public.profiles(id) on delete cascade,
 creator_name text not null default 'Lector', title text not null check (char_length(title) between 2 and 90),
 description text not null default '' check (char_length(description) <= 500), starts_at timestamptz not null, created_at timestamptz not null default now()
);
create table if not exists public.event_attendees (
 event_id uuid not null references public.literary_events(id) on delete cascade,
 user_id uuid not null references public.profiles(id) on delete cascade, joined_at timestamptz not null default now(),
 primary key (event_id,user_id)
);
create index if not exists clubs_created_idx on public.reading_clubs(created_at desc);
create index if not exists events_start_idx on public.literary_events(starts_at);
create index if not exists messages_inbox_idx on public.direct_messages(recipient_id,created_at desc);
alter table public.reading_clubs enable row level security;
alter table public.club_members enable row level security;
alter table public.direct_messages enable row level security;
alter table public.literary_events enable row level security;
alter table public.event_attendees enable row level security;
drop policy if exists "clubs visibles a miembros" on public.reading_clubs;
create policy "clubs visibles a miembros" on public.reading_clubs for select to authenticated using (true);
drop policy if exists "crear clubes propios" on public.reading_clubs;
create policy "crear clubes propios" on public.reading_clubs for insert to authenticated with check (auth.uid() = owner_id);
drop policy if exists "editar clubes propios" on public.reading_clubs;
create policy "editar clubes propios" on public.reading_clubs for update to authenticated using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
drop policy if exists "borrar clubes propios" on public.reading_clubs;
create policy "borrar clubes propios" on public.reading_clubs for delete to authenticated using (auth.uid() = owner_id);
drop policy if exists "miembros visibles" on public.club_members;
create policy "miembros visibles" on public.club_members for select to authenticated using (true);
drop policy if exists "gestionar membresia propia" on public.club_members;
create policy "gestionar membresia propia" on public.club_members for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "mensajes solo participantes" on public.direct_messages;
create policy "mensajes solo participantes" on public.direct_messages for select to authenticated using (auth.uid() = sender_id or auth.uid() = recipient_id);
drop policy if exists "enviar mensajes propios" on public.direct_messages;
create policy "enviar mensajes propios" on public.direct_messages for insert to authenticated with check (auth.uid() = sender_id);
drop policy if exists "borrar mensajes enviados" on public.direct_messages;
create policy "borrar mensajes enviados" on public.direct_messages for delete to authenticated using (auth.uid() = sender_id);
drop policy if exists "eventos visibles" on public.literary_events;
create policy "eventos visibles" on public.literary_events for select to authenticated using (true);
drop policy if exists "crear eventos propios" on public.literary_events;
create policy "crear eventos propios" on public.literary_events for insert to authenticated with check (auth.uid() = creator_id);
drop policy if exists "editar eventos propios" on public.literary_events;
create policy "editar eventos propios" on public.literary_events for update to authenticated using (auth.uid() = creator_id) with check (auth.uid() = creator_id);
drop policy if exists "borrar eventos propios" on public.literary_events;
create policy "borrar eventos propios" on public.literary_events for delete to authenticated using (auth.uid() = creator_id);
drop policy if exists "asistentes visibles" on public.event_attendees;
create policy "asistentes visibles" on public.event_attendees for select to authenticated using (true);
drop policy if exists "gestionar asistencia propia" on public.event_attendees;
create policy "gestionar asistencia propia" on public.event_attendees for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
grant select, insert, update, delete on public.reading_clubs to authenticated;
grant select, insert, delete on public.club_members to authenticated;
grant select, insert, delete on public.direct_messages to authenticated;
grant select, insert, update, delete on public.literary_events to authenticated;
grant select, insert, delete on public.event_attendees to authenticated;
