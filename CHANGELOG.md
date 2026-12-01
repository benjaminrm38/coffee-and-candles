# Cambios

## 2026-12-01 · Seguridad y confianza
- Añadida una página pública que documenta acceso, tratamiento de datos, controles de despliegue, pruebas disponibles y vías de contacto con enlaces a sus fuentes.
- Verificado en el proyecto Supabase conectado el estado de RLS, los privilegios de funciones y la región; la página distingue esta comprobación puntual de una auditoría independiente.
- Endurecido el `search_path` de las funciones sensibles y retirado el acceso RPC directo a los disparadores, con comprobaciones de privilegios en CI.
- Documentada la protección de contraseñas filtradas como pendiente: Supabase la reserva para Pro y superiores, y el asesor de la instancia la reporta desactivada.
- Corregida la guía de seguridad para describir las cabeceras realmente presentes y no afirmar que existe una CSP.
- El borrado de cuenta retira las imágenes del perfil antes de eliminar los registros y expone el alcance de la operación.

## 2026-12-01 · Nuevas estanterías en Descubrir
- Ampliadas las recomendaciones a más de 40 géneros y subgéneros, organizados por familias para facilitar la exploración.
- Añadidas estanterías de dark romance, thriller psicológico, misterio, fantasía, ciencia ficción, distopía, cyberpunk, gótico, terror, aventura, narrativa y más.
- Evitados envíos duplicados al guardar el mismo título en la biblioteca y mejorados los estados accesibles de los filtros.

## 2026-11-30 · Mejoras para clubes y comunidad
- Añadida búsqueda de clubes por nombre, tema y lector fundador, con filtro entre todos los clubes y los círculos propios.
- Simplificados los estados de participación y los mensajes de incorporación o salida del club.
- Las acciones de The Society actualizan solo la sección afectada, reduciendo consultas innecesarias a Supabase.
- Refuerzo de accesibilidad en acciones sociales, filtros y formularios; prevención de envíos duplicados y protección ante fechas inválidas.

## 2026-11-30 · Supabase como único modo de persistencia
- Retirado el acceso sin cuenta y el almacenamiento local de la aplicación; autenticación y datos requieren Supabase.
- Añadida una pantalla con instrucciones cuando faltan las variables de configuración.
- Eliminadas las rutas de inicio con usuario de ejemplo y la compilación estática de demostración.

## 2026-11-30 · Modo vela
- Temporizador de lectura con pausa, continuación y registro de minutos por sesión.
- Registro opcional de páginas avanzadas; actualiza el progreso del libro al guardar la sesión.
- Historial de sesiones por libro y racha que también reconoce sesiones temporizadas.
- Migración Supabase con RLS y escritura atómica de sesión/progreso; el modo demo persiste sesiones en localStorage.
- Animación de llama discreta, adaptable a móvil y desactivada con `prefers-reduced-motion`.


## 2026-11-30 · Estadísticas y racha
- Desglose mensual de libros terminados durante el año seleccionado.
- Racha de lectura calculada con días que contienen al menos una entrada de tipo diario; notas y citas quedan fuera.
- Pruebas para meses vacíos, fechas inválidas, rachas vigentes y entradas de otros tipos.
- Cálculos locales sin cambios en el esquema de Supabase ni pérdida de compatibilidad con el modo demo.

## 2026-11-30 · Descubrimiento y hábitos
- Nueva sección Descubrir con selecciones por género consultadas en Open Library y acción para guardar libros en la lista de lectura.
- Resumen de lecturas del año, páginas anotadas y valoración media calculado desde la biblioteca, sin cambios de esquema.
- Navegación y estados adaptables, incluida una explicación para la demo estática sin conexión.


## 0.2.0

**Nuevo**
- Editar el texto y la página de una entrada ya guardada.
- Progreso de lectura: página actual, páginas del libro y barra de progreso.
- Fechas de inicio y fin que se rellenan solas al cambiar el estado del libro.
- Meta anual de libros, con contador en la biblioteca.
- Modo oscuro (sigue al sistema, o se fuerza desde el pie de página).
- Borrar mi cuenta y todos mis datos (función SQL `delete_my_account`).
- Botón «Probar con libros de ejemplo» en la portada del modo demo.
- Título de pestaña distinto en cada pantalla.
- Compilación de demostración en un solo archivo (`npm run build:demo`).

**Mejoras**
- Confirmaciones dentro de la página en lugar de ventanas del navegador (que pueden estar bloqueadas).
- La app sigue funcionando si el navegador bloquea `localStorage` (usa memoria temporal).
- Las valoraciones de solo lectura ya no meten botones dentro de enlaces (HTML válido).
- Las fechas sin hora no se desplazan un día según la zona horaria.
- Instalación SQL repetible y migración desde la versión 0.1 sin perder datos.
- El trigger de alta de usuarios reintenta si el nombre generado ya existe.
- Las portadas generadas usan más colores y muestran el autor.

**Verificación**
- 32 pruebas automáticas (utilidades, almacén local y flujo completo de la interfaz) y 8 de integración contra Postgres con RLS.
- 0 problemas de accesibilidad detectados con axe-core en todas las pantallas, en claro y oscuro.
- La configuración de nginx se ha probado con nginx real.

**Arreglado**
- «Probar con libros de ejemplo» abría la biblioteca antes de crear los libros y salía vacía.

## 0.1.0

Primera versión: biblioteca, búsqueda con Open Library, entradas privadas o públicas, perfil público, exportación y modo demo.

## The Society — comunidad ampliada
- Añadidos clubes de lectura con creación, listado y membresía.
- Añadida correspondencia privada entre perfiles; las consultas Supabase quedan limitadas por RLS a emisor y destinatario.
- Añadidos encuentros literarios con fecha, descripción y confirmación de asistencia.
- Añadida navegación por pestañas y diseño adaptable para las nuevas secciones.
- Nuevo script `supabase/community.sql`; ejecutar tras `schema.sql` y `social.sql`.

## 2026-11-30 · Consolidación del sistema visual
- Unificación de la biblioteca, ficha de libro, formularios, perfiles, búsqueda y comunidad bajo una misma identidad editorial cálida.
- Jerarquía tipográfica y espaciado refinados; superficies, bordes, sombras y botones coherentes.
- Estantería adaptable con tarjetas de lectura más claras y estados visuales consistentes.
- Mejoras responsive para navegación, fichas, formularios y resultados de búsqueda.
- Refuerzo de foco visible, contraste y respeto por `prefers-reduced-motion`.
- Ajustes específicos para el tema oscuro y las pantallas de cuenta.

## Perfil literario personalizable
- Añadidos ambiente lector, géneros favoritos y una selección pública de hasta seis libros.
- La estantería destacada solo muestra los libros elegidos expresamente por el propietario; los demás permanecen fuera del perfil público.
- Añadida persistencia compatible con el modo local y Supabase. La migración `supabase/profile-media.sql` incorpora las columnas necesarias.
