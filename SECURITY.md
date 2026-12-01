# Seguridad

## Cómo avisar de un problema

Si encuentras una vulnerabilidad, **no abras una issue pública**. Usa la opción _Security → Report a vulnerability_ del [repositorio de GitHub](https://github.com/benjaminrm38/coffee-and-candles/security) si está disponible; si no aparece, escribe al propietario del repositorio. Intentaremos responder en pocos días. No se publica una dirección de correo de seguridad.

## Qué proteger

- Nunca pongas la clave secreta ni <code>service_role</code> de Supabase en código, variables <code>VITE_*</code> ni GitHub. Solo la clave pública (_publishable_) va en la web.
- La seguridad de los datos la aplican las políticas RLS de [supabase/schema.sql](supabase/schema.sql) y las migraciones sociales y de comunidad. Los cambios del esquema deben mantener privados los datos que no se hayan compartido.
- Las entradas se crean privadas. Los campos del perfil y las imágenes del bucket <code>avatars</code> son públicos; las políticas de [supabase/profile-media.sql](supabase/profile-media.sql) restringen la escritura de imágenes a la carpeta de la cuenta.
- [nginx.conf](nginx.conf) define <code>X-Content-Type-Options</code>, <code>X-Frame-Options</code> y <code>Referrer-Policy</code>. [vercel.json](vercel.json) define la reescritura de rutas de la aplicación. No hay una política CSP definida en esos archivos; no se debe dar por activa en un despliegue.
- Las reglas escritas en el repositorio no verifican que las migraciones o cabeceras estén aplicadas en una instancia concreta.

## Pruebas y alcance

El [workflow de CI](.github/workflows/ci.yml) define pruebas automatizadas, compilación e integración con Postgres y PostgREST. La integración prepara [schema.sql](supabase/schema.sql) y [reading-sessions.sql](supabase/reading-sessions.sql), no las migraciones sociales, de comunidad o de imágenes. Estas pruebas no son una certificación ni una auditoría independiente.

No se documentan certificaciones externas, un informe de auditoría independiente, la región del proyecto Supabase ni los plazos de retención de sus copias de seguridad.
