-- Permite que la cuenta moderadora designada retire contenido de The Society.
-- Ejecutar después de supabase/social.sql.
drop policy if exists "moderadores borrar posts" on public.social_posts;
create policy "moderadores borrar posts"
  on public.social_posts for delete to authenticated
  using (lower((select auth.jwt() ->> 'email')) = 'benjaminrm38@gmail.com');

drop policy if exists "moderadores borrar comentarios" on public.social_comments;
create policy "moderadores borrar comentarios"
  on public.social_comments for delete to authenticated
  using (lower((select auth.jwt() ->> 'email')) = 'benjaminrm38@gmail.com');
