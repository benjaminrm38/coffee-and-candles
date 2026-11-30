# Prueba de integración con una base de datos real

Comprueba `supabaseStore` (el código que usa la app con Supabase) contra **Postgres + PostgREST** con las reglas de seguridad (RLS) de `supabase/schema.sql` y `supabase/reading-sessions.sql` activas: dos usuarios y un visitante anónimo intentan ver, editar y borrar cosas ajenas.

No prueba el inicio de sesión (GoTrue): los usuarios se simulan con tokens JWT firmados.

## Pasos

1. Crea una base de datos vacía `t2` en un Postgres local (cambia el nombre en `postgrest.conf` si usas otro).
2. Aplica, en este orden: `stub-supabase.sql`, `../../supabase/schema.sql`, `../../supabase/reading-sessions.sql` y `seed-users.sql`.
3. Arranca PostgREST (https://postgrest.org) con `postgrest scripts/db-test/postgrest.conf`.
4. Ejecuta `npm run test:db` con la variable `PGREST_URL=http://127.0.0.1:3000` definida (Linux/macOS: `PGREST_URL=http://127.0.0.1:3000 npm run test:db`; PowerShell: `$env:PGREST_URL='http://127.0.0.1:3000'; npm run test:db`).

El workflow de GitHub Actions (`.github/workflows/ci.yml`, trabajo `db-integration`) automatiza estos mismos pasos.

Los tests se omiten solos si no existe la variable `PGREST_URL`, así que `npm test` normal no necesita nada de esto.
