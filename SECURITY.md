# Seguridad

## Cómo avisar de un problema

Si encuentras una vulnerabilidad, **no abras una issue pública**. Usa la pestaña _Security → Report a vulnerability_ del repositorio de GitHub, o escribe al propietario del repositorio. Intentaremos responder en pocos días.

## Qué proteger

- **Nunca** pongas la _Secret key_ ni la clave `service_role` de Supabase en el código, en variables `VITE_*` ni en GitHub. Solo la clave pública (_publishable_) va en la web.
- La seguridad de los datos la imponen las políticas RLS de `supabase/schema.sql`. Cualquier cambio en el esquema debe mantener que lo privado solo lo vea su dueño.
- Las cabeceras de seguridad y la política de contenido (CSP) están en `vercel.json` y `nginx.conf`. Si usas un dominio propio para Supabase, añádelo a `connect-src`.
