-- Moderación de The Society: moderadores en tabla, borrado y suspensión auditados.
-- Ejecutar después de supabase/social.sql y supabase/schema.sql.
-- YA APLICADO en el proyecto de Supabase. No volver a ejecutar.
-- Sustituye la versión anterior basada en un email fijo en las políticas.

-- 1. Moderadores (se gestionan solo desde SQL con el rol de servicio)
create table if not exists public.moderators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.moderators enable row level security;

-- 2. Estado de suspensión en perfiles
alter table public.profiles add column if not exists is_suspended boolean not null default false;
alter table public.profiles add column if not exists suspended_reason text;

-- 3. Funciones de comprobación
create or replace function public.is_moderator()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from public.moderators m where m.user_id = (select auth.uid()));
$$;

create or replace function public.is_suspended()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce((select p.is_suspended from public.profiles p where p.id = (select auth.uid())), false);
$$;

-- Cuenta moderadora inicial
-- Solo si la cuenta existe (en CI la base de prueba no tiene este usuario).
insert into public.moderators(user_id)
  select id from auth.users where id = 'e52b2de8-d6ac-45e5-b219-3294f9e7c14d'
  on conflict do nothing;

-- 4. Solo un moderador puede cambiar el estado de moderación de un perfil
create or replace function public.protect_profile_moderation_fields()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if (new.is_suspended is distinct from old.is_suspended
      or new.suspended_reason is distinct from old.suspended_reason)
     and not public.is_moderator() then
    raise exception 'No puedes cambiar el estado de moderación de un perfil';
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_moderation on public.profiles;
create trigger protect_profile_moderation
  before update on public.profiles
  for each row execute function public.protect_profile_moderation_fields();

-- 5. Registro de acciones
create table if not exists public.moderation_log (
  id bigint generated always as identity primary key,
  moderator_id uuid not null references auth.users(id),
  action text not null,
  target_type text not null,
  target_id text not null,
  target_user_id uuid,
  reason text,
  snapshot jsonb,
  created_at timestamptz not null default now()
);
alter table public.moderation_log enable row level security;

drop policy if exists "moderadores leen registro" on public.moderation_log;
create policy "moderadores leen registro" on public.moderation_log
  for select to authenticated using (public.is_moderator());

-- 6. Se eliminan los borrados directos: todo borrado de moderación pasa por funciones con registro
drop policy if exists "moderadores borrar posts" on public.social_posts;
drop policy if exists "moderadores borrar comentarios" on public.social_comments;

-- 7. Funciones de moderación
create or replace function public.mod_delete_post(p_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_row public.social_posts%rowtype;
begin
  if not public.is_moderator() then raise exception 'No autorizado' using errcode = '42501'; end if;
  if p_reason is null or length(trim(p_reason)) < 3 then raise exception 'Indica un motivo'; end if;
  select * into v_row from public.social_posts where id = p_id;
  if not found then raise exception 'Publicación no encontrada'; end if;
  insert into public.moderation_log(moderator_id, action, target_type, target_id, target_user_id, reason, snapshot)
    values ((select auth.uid()), 'delete_post', 'post', p_id::text, v_row.user_id, trim(p_reason), to_jsonb(v_row));
  delete from public.social_posts where id = p_id;
end;
$$;

create or replace function public.mod_delete_comment(p_id uuid, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare v_row public.social_comments%rowtype;
begin
  if not public.is_moderator() then raise exception 'No autorizado' using errcode = '42501'; end if;
  if p_reason is null or length(trim(p_reason)) < 3 then raise exception 'Indica un motivo'; end if;
  select * into v_row from public.social_comments where id = p_id;
  if not found then raise exception 'Comentario no encontrado'; end if;
  insert into public.moderation_log(moderator_id, action, target_type, target_id, target_user_id, reason, snapshot)
    values ((select auth.uid()), 'delete_comment', 'comment', p_id::text, v_row.user_id, trim(p_reason), to_jsonb(v_row));
  delete from public.social_comments where id = p_id;
end;
$$;

create or replace function public.mod_set_suspended(p_user_id uuid, p_suspended boolean, p_reason text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_moderator() then raise exception 'No autorizado' using errcode = '42501'; end if;
  if p_user_id = (select auth.uid()) then raise exception 'No puedes suspenderte a ti mismo'; end if;
  if exists (select 1 from public.moderators m where m.user_id = p_user_id) then
    raise exception 'No puedes suspender a otro moderador';
  end if;
  if p_suspended and (p_reason is null or length(trim(p_reason)) < 3) then
    raise exception 'Indica un motivo';
  end if;
  update public.profiles
    set is_suspended = p_suspended,
        suspended_reason = case when p_suspended then trim(p_reason) else null end
    where id = p_user_id;
  if not found then raise exception 'Usuario no encontrado'; end if;
  insert into public.moderation_log(moderator_id, action, target_type, target_id, target_user_id, reason)
    values ((select auth.uid()), case when p_suspended then 'suspend_user' else 'unsuspend_user' end,
            'user', p_user_id::text, p_user_id, nullif(trim(coalesce(p_reason, '')), ''));
end;
$$;

-- 8. Permisos explícitos (los privilegios por defecto no se aplican a estas funciones)
revoke execute on function public.mod_delete_post(uuid, text) from public, anon;
revoke execute on function public.mod_delete_comment(uuid, text) from public, anon;
revoke execute on function public.mod_set_suspended(uuid, boolean, text) from public, anon;
revoke execute on function public.is_moderator() from public, anon;
revoke execute on function public.is_suspended() from public, anon;

grant execute on function public.is_moderator() to authenticated;
grant execute on function public.is_suspended() to authenticated;
grant execute on function public.mod_delete_post(uuid, text) to authenticated;
grant execute on function public.mod_delete_comment(uuid, text) to authenticated;
grant execute on function public.mod_set_suspended(uuid, boolean, text) to authenticated;
grant select on public.moderation_log to authenticated;
revoke all on public.moderators from anon;
revoke all on public.moderation_log from anon;

-- 9. Usuarios suspendidos no pueden escribir (restrictivas: se suman a las políticas existentes)
drop policy if exists "suspendidos no publican" on public.social_posts;
create policy "suspendidos no publican" on public.social_posts
  as restrictive for insert to authenticated with check (not public.is_suspended());

drop policy if exists "suspendidos no comentan" on public.social_comments;
create policy "suspendidos no comentan" on public.social_comments
  as restrictive for insert to authenticated with check (not public.is_suspended());

-- direct_messages vive en community.sql; solo se aplica si esa tabla existe.
do $$
begin
  if to_regclass('public.direct_messages') is not null then
    drop policy if exists "suspendidos no escriben mensajes" on public.direct_messages;
    create policy "suspendidos no escriben mensajes" on public.direct_messages
      as restrictive for insert to authenticated with check (not public.is_suspended());
  end if;
end
$$;
