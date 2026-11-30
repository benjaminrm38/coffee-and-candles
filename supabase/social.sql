-- The Society · añadir comunidad social a una instalación Supabase existente.
-- Ejecutar después de schema.sql desde Supabase > SQL Editor.
create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1200),
  created_at timestamptz not null default now()
);
create table if not exists public.social_likes (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(post_id,user_id)
);
create table if not exists public.social_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.social_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create table if not exists public.social_follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(follower_id,following_id),
  check(follower_id <> following_id)
);
create index if not exists social_posts_recent_idx on public.social_posts(created_at desc);
create index if not exists social_comments_post_idx on public.social_comments(post_id,created_at);
alter table public.social_posts enable row level security;
alter table public.social_likes enable row level security;
alter table public.social_comments enable row level security;
alter table public.social_follows enable row level security;
drop policy if exists "posts visibles" on public.social_posts;
create policy "posts visibles" on public.social_posts for select to authenticated using (true);
drop policy if exists "crear mis posts" on public.social_posts;
create policy "crear mis posts" on public.social_posts for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "editar mis posts" on public.social_posts;
create policy "editar mis posts" on public.social_posts for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "borrar mis posts" on public.social_posts;
create policy "borrar mis posts" on public.social_posts for delete to authenticated using (auth.uid() = user_id);
drop policy if exists "likes visibles" on public.social_likes;
create policy "likes visibles" on public.social_likes for select to authenticated using (true);
drop policy if exists "gestionar mis likes" on public.social_likes;
create policy "gestionar mis likes" on public.social_likes for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "comentarios visibles" on public.social_comments;
create policy "comentarios visibles" on public.social_comments for select to authenticated using (true);
drop policy if exists "gestionar mis comentarios" on public.social_comments;
create policy "gestionar mis comentarios" on public.social_comments for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "seguimientos visibles" on public.social_follows;
create policy "seguimientos visibles" on public.social_follows for select to authenticated using (true);
drop policy if exists "gestionar mis seguimientos" on public.social_follows;
create policy "gestionar mis seguimientos" on public.social_follows for all to authenticated using (auth.uid() = follower_id) with check (auth.uid() = follower_id);
grant select, insert, update, delete on public.social_posts to authenticated;
grant select, insert, delete on public.social_likes to authenticated;
grant select, insert, delete on public.social_comments to authenticated;
grant select, insert, delete on public.social_follows to authenticated;
