-- Dos usuarios de prueba (el trigger handle_new_user crea sus perfiles). Se puede ejecutar varias veces.
insert into auth.users (id, email) values
  ('aaaaaaaa-0000-0000-0000-000000000001', 'ana@prueba.com'),
  ('bbbbbbbb-0000-0000-0000-000000000002', 'ben@prueba.com')
on conflict (id) do nothing;
