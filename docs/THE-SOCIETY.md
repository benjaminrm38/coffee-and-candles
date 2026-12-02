# The Society · comunidad interna

Se incorpora una sección privada para usuarios autenticados en `/sociedad`.

## Funciones
- Publicaciones de texto (hasta 1.200 caracteres).
- Feed cronológico de publicaciones.
- Me gusta y retirada del me gusta.
- Comentarios (hasta 500 caracteres).
- Seguir/dejar de seguir autores.
- Enlaces a perfiles públicos y navegación desde el menú principal.
- Diseño responsive con estética de salón literario oscuro y acentos de latón.

## Activar con Supabase
1. Abre el proyecto Supabase y entra en **SQL Editor**.
2. Ejecuta `supabase/social.sql` después de haber aplicado `supabase/schema.sql`.
3. Ejecuta `supabase/moderation.sql` para dar permisos de moderación a `benjaminrm38@gmail.com`.
4. Recarga la aplicación y entra con la cuenta moderadora.

La migración crea tablas separadas para publicaciones, likes, comentarios y seguimientos, con RLS activado. Cada usuario solo puede crear y retirar sus propias interacciones; la comunidad autenticada puede leer las publicaciones.

La ruta `/moderacion` permite eliminar publicaciones y comentarios. La cuenta autorizada se valida tanto en la interfaz como mediante políticas RLS en Supabase.

## Modo demo
Sin credenciales de Supabase, los datos sociales se guardan en el navegador actual (`localStorage`). Es una simulación local: no sincroniza publicaciones con otros dispositivos ni con otros usuarios. Para una comunidad compartida entre cuentas reales, configura Supabase y aplica la migración SQL.
