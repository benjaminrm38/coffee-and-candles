# Seguridad

## Cómo avisar de un problema

Si encuentras una vulnerabilidad, **no abras una issue pública**. Usa la opción _Security → Report a vulnerability_ del [repositorio de GitHub](https://github.com/benjaminrm38/coffee-and-candles/security) si está disponible; si no aparece, escribe al propietario del repositorio. Intentaremos responder en pocos días. No se publica una dirección de correo de seguridad.

## Qué proteger

- Nunca pongas la clave secreta ni <code>service_role</code> de Supabase en código, variables <code>VITE_*</code> ni GitHub. Solo la clave pública (_publishable_) va en la web.
- La seguridad de los datos la aplican las políticas RLS de [supabase/schema.sql](supabase/schema.sql) y las migraciones sociales y de comunidad. Los cambios del esquema deben mantener privados los datos que no se hayan compartido.
- Las entradas se crean privadas. Los campos del perfil y las imágenes del bucket <code>avatars</code> son públicos; las políticas de [supabase/profile-media.sql](supabase/profile-media.sql) restringen la escritura de imágenes a la carpeta de la cuenta.
- [nginx.conf](nginx.conf) define <code>X-Content-Type-Options</code>, <code>X-Frame-Options</code> y <code>Referrer-Policy</code>. [vercel.json](vercel.json) define la reescritura de rutas de la aplicación. No hay una política CSP definida en esos archivos; no se debe dar por activa en un despliegue.
- [supabase/security-hardening.sql](supabase/security-hardening.sql) fija el `search_path` de funciones sensibles y retira el acceso RPC directo a las funciones de disparador. Las funciones de borrar cuenta y registrar sesiones siguen disponibles a cuentas autenticadas porque la aplicación las necesita y cada una valida identidad/propiedad.
- En la inspección de solo lectura del proyecto Supabase conectado, el 1 de diciembre de 2026, se confirmó RLS habilitado en las tablas públicas revisadas, los disparadores activos y esos privilegios; la región del proyecto es `eu-west-1`. Es una comprobación puntual, no una prueba de penetración ni una garantía sobre cada solicitud en producción.
- El asesor de seguridad de Supabase reportó ese día desactivada la protección de contraseñas filtradas. Supabase documenta que esta opción está disponible en Pro y superiores: [Password security](https://supabase.com/docs/guides/auth/password-security).
- Las cabeceras de respuesta del dominio desplegado y los plazos reales de retención de copias del proveedor no se han verificado.

## Pruebas y alcance

El [workflow de CI](.github/workflows/ci.yml) define pruebas automatizadas, compilación e integración con Postgres y PostgREST. La integración prepara [schema.sql](supabase/schema.sql), [security-hardening.sql](supabase/security-hardening.sql) y [reading-sessions.sql](supabase/reading-sessions.sql), y comprueba los privilegios de las funciones sensibles; no prepara las migraciones sociales, de comunidad o de imágenes. Estas pruebas no son una certificación ni una auditoría independiente.

No se documentan certificaciones externas ni un informe de auditoría independiente. La región está verificada para el proyecto Supabase conectado; no se han confirmado la retención de copias de seguridad, las cabeceras de respuesta del dominio o un inventario completo de proveedores.
