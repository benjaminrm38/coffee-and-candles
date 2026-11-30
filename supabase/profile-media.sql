-- Coffee & Candles · personalización del perfil y almacenamiento de imágenes
-- Ejecutar una vez en Supabase → SQL Editor → Run.
-- La estantería pública solo consulta los IDs seleccionados por el propio lector;
-- no se publican automáticamente todos los libros de su biblioteca.

alter table public.profiles
  add column if not exists avatar_url text,
  add column if not exists cover_url text,
  add column if not exists favorite_quote text not null default '' check (char_length(favorite_quote) <= 180),
  add column if not exists accent text not null default 'brass' check (accent in ('brass', 'wine', 'moss', 'blue')),
  add column if not exists favorite_genres text[] not null default '{}',
  add column if not exists reader_mood text not null default '' check (char_length(reader_mood) <= 80),
  add column if not exists featured_book_ids uuid[] not null default '{}';

-- Bucket público para mostrar avatares y portadas en perfiles públicos.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Cualquier visitante puede ver las imágenes del bucket; cada usuario solo
-- puede subir, reemplazar o borrar archivos dentro de su propia carpeta UUID.
drop policy if exists "Public profile images are viewable" on storage.objects;
create policy "Public profile images are viewable"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users upload their own profile images" on storage.objects;
create policy "Users upload their own profile images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users update their own profile images" on storage.objects;
create policy "Users update their own profile images"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "Users delete their own profile images" on storage.objects;
create policy "Users delete their own profile images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
