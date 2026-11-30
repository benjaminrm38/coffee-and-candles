# Coffee & Candles

**Diario de lectura con perfil público opcional.** Guarda notas, citas y reseñas de cada libro que lees y publica solo lo que quieras compartir.

![Portada de Coffee & Candles](docs/img/landing.png)

## Qué hace

- **Biblioteca personal** con estados (quiero leer, leyendo, leído), valoración de 1 a 5, progreso de lectura, fechas automáticas y sesiones temporizadas con el Modo vela.
- **Meta anual** de libros leídos, con contador.
- **Cuatro tipos de entrada** por libro: nota, cita (con página), reseña y diario de lectura. Se pueden editar.
- **Privado por defecto.** Cada entrada nace en «Solo yo» y se publica con un clic.
- **Perfil público personalizable** en `/u/tu_usuario`, con foto de perfil, portada, biografía, cita favorita, color de identidad y tus entradas públicas agrupadas por libro.
- **Búsqueda de libros** con portadas gracias a [Open Library](https://openlibrary.org/developers/api) (sin clave de API).
- **Exportación** de todo tu diario en Markdown o JSON, y **borrado de cuenta** con todos sus datos.
- **Modo oscuro** automático o a elección, y accesible (0 problemas con axe-core).
- **Modo demo**: sin configurar nada, la app funciona guardando los datos en el navegador.

| Biblioteca | Libro (móvil) |
| --- | --- |
| ![Biblioteca](docs/img/biblioteca.png) | ![Libro en móvil](docs/img/libro-movil.png) |

## Empezar en 2 minutos (modo demo)

```bash
npm install
npm run dev
```

Abre la dirección que muestra la terminal, pulsa **Empezar mi diario**, escribe cualquier correo y, en la biblioteca vacía, pulsa **Cargar libros de ejemplo**.

## Conectar una base de datos real (Supabase)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. En el **SQL Editor**, pega y ejecuta [`supabase/schema.sql`](supabase/schema.sql) para crear las tablas principales, las reglas de seguridad (RLS) y la vista pública.
3. Ejecuta [`supabase/reading-sessions.sql`](supabase/reading-sessions.sql) después del esquema para habilitar y proteger el guardado del Modo vela.
4. Copia `.env.example` como `.env.local` y rellena:
   - `VITE_SUPABASE_URL`: la URL de tu proyecto.
   - `VITE_SUPABASE_ANON_KEY`: la clave `anon` / pública (en *Project Settings → API*; los nombres del menú pueden variar).
5. Reinicia `npm run dev`. El aviso amarillo de «Modo demo» desaparecerá.
6. Ejecuta también [`supabase/profile-media.sql`](supabase/profile-media.sql) para añadir los campos de personalización y el bucket público de imágenes con políticas que limitan las subidas a la carpeta de cada usuario.
7. En *Authentication* puedes desactivar la confirmación por correo mientras desarrollas, y añadir la URL de tu despliegue en la configuración de URLs.

> **Nunca** pongas la clave `service_role` en el frontend. La clave `anon` es pública por diseño: la seguridad real la imponen las políticas RLS del esquema.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve la compilación para probarla |
| `npm test` | Ejecuta las 32 pruebas (utilidades, almacén local y flujo completo de la interfaz) |
| `npm run test:db` | Prueba de integración contra Postgres con RLS (ver `scripts/db-test/README.md`) |
| `npm run build:demo` | Demostración en un solo archivo (`dist-demo/index.html`) |

## Descubrir y hábitos de lectura

- **Descubrir** explora recomendaciones de Open Library por género y permite guardar cualquier título en «Quiero leer» sin salir de la experiencia.
- **Hábitos** muestra libros terminados por mes, la racha de días con entradas de diario o sesiones de lectura, páginas registradas y valoración media. Las sesiones añaden minutos y páginas avanzadas al libro.

La vista de Descubrir usa Open Library en la aplicación normal. La compilación estática de demostración sigue funcionando sin red y muestra un aviso cuando las búsquedas externas están desactivadas.

## Estructura

```
src/
  data/         Capa de datos: localStore (demo) y supabaseStore, con la misma interfaz
  lib/          Utilidades puras para calendario y racha de lectura
  lib/          Utilidades puras: Open Library, exportación, constantes
  context/      Sesión y perfil (AuthContext)
  components/   Layout, EntryCard, EntryComposer, BookCover, RatingStars…
  pages/        Una pantalla por ruta
  styles/       Un único CSS con tokens (colores, tipografía)
supabase/       schema.sql (tablas, RLS, vista pública, triggers, borrado de cuenta)
scripts/        Entorno para probar el esquema y el acceso a datos con Postgres real
docs/           Arquitectura, hoja de ruta, despliegue, diseño y servicio en Fiverr
tests/          Vitest + Testing Library
```

Más detalle en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

## Despliegue

- **Vercel o Netlify**: importa el repositorio, añade las dos variables `VITE_*` y despliega. Los archivos `vercel.json` y `public/_redirects` ya resuelven las rutas de la app.
- **Docker / tu propio servidor**: `docker compose up -d --build` y abre `http://localhost:8080`.

Guía completa en [`docs/DESPLIEGUE.md`](docs/DESPLIEGUE.md).

## Hoja de ruta

Mejoras previstas (importar JSON, etiquetas, estadísticas, clubes de lectura…) en [`docs/ROADMAP.md`](docs/ROADMAP.md); lo ya hecho, en [`CHANGELOG.md`](CHANGELOG.md). Las contribuciones son bienvenidas.

## Créditos y licencia

- Datos de libros y portadas: [Open Library](https://openlibrary.org).
- Tipografías: Literata y Schibsted Grotesk (Google Fonts, licencia OFL).
- Licencia [MIT](LICENSE).

## The Society: comunidad ampliada

La sección `/sociedad` incorpora cuatro espacios: el feed social, clubes de lectura, correspondencia privada y encuentros literarios. Para habilitar estas funciones con cuentas reales de Supabase, ejecuta en SQL Editor, en este orden:

1. `supabase/schema.sql`
2. `supabase/reading-sessions.sql`
3. `supabase/social.sql`
4. `supabase/community.sql`
5. `supabase/profile-media.sql` (foto, portada y personalización del perfil)

`community.sql` crea clubes y membresías, mensajes directos con lectura restringida a emisor y destinatario, encuentros y asistentes. Las políticas RLS deben permanecer activas. No publiques nunca la clave `service_role` en el frontend.

En modo demo, los datos se almacenan en localStorage y no se sincronizan entre dispositivos ni representan una comunidad multiusuario real. Para probar mensajería entre usuarios distintos y colaboración real, configura un proyecto Supabase y crea cuentas separadas.

## Dirección visual

Coffee & Candles utiliza un lenguaje editorial inspirado en una librería-cafetería: papel marfil, tinta espresso, acentos de latón y luz de vela. La interfaz prioriza la lectura y la exploración, con una jerarquía tipográfica serif para el contenido literario y sans serif para navegación y controles. Biblioteca, fichas, perfiles y comunidad comparten componentes visuales, estados accesibles y adaptación móvil.
