# Cambios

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

## 0.3.0

**Calidad y configuración**

- ESLint 9 y Prettier, con `.editorconfig`, `.nvmrc`, `.gitattributes` y `npm run check` (lint + formato + pruebas + compilación).
- CI de GitHub con lint, formato, pruebas y compilación. La prueba de base de datos pasa a un flujo manual (`db-integration.yml`).
- Dependabot, plantillas de issues y de pull request, `CONTRIBUTING.md` y `SECURITY.md`.

**Seguridad**

- Cabeceras de seguridad y política de contenido (CSP) en `vercel.json` y `nginx.conf`, probadas con un navegador real.

**Aplicación**

- Recuperar contraseña por correo (`/restablecer`) y mensajes de error de autenticación en castellano.
- Pantalla de error en lugar de la página en blanco (`ErrorBoundary`).
- Título de la portada más contenido; metadatos para compartir, manifiesto, iconos y `robots.txt`.

**Verificación**

- 46 pruebas automáticas; lint y formato sin avisos. El lint detectó un fallo real (funciones no expuestas en el contexto de sesión) antes de publicar.

## 0.2.1

- `schema.sql` concede ahora los permisos de la API de forma explícita (Supabase ya no expone las tablas nuevas automáticamente). Instalación repetible en proyectos nuevos y antiguos.
- La app acepta la clave pública nueva (`VITE_SUPABASE_PUBLISHABLE_KEY`, `sb_publishable_…`) y la antigua (`VITE_SUPABASE_ANON_KEY`).
