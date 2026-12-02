# Coffee & Candles

**Diario de lectura y comunidad literaria.** Guarda notas, citas y reseñas, descubre círculos de lectura y conversa con lectores. Tu diario sigue siendo privado por defecto; tú decides qué compartir.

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
- **Página pública de seguridad y confianza** (`/seguridad`) con alcance de las políticas de acceso, uso de datos, controles de despliegue, pruebas disponibles y vías de reporte.

| Biblioteca | Libro (móvil) |
| --- | --- |
| ![Biblioteca](docs/img/biblioteca.png) | ![Libro en móvil](docs/img/libro-movil.png) |

## Empezar

```bash
npm install
npm run dev
```

Configura primero las variables de Supabase. Sin ellas, la app muestra instrucciones y no guarda datos localmente.

## Conectar una base de datos real (Supabase)

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com).
2. En el **SQL Editor**, pega y ejecuta [`supabase/schema.sql`](supabase/schema.sql) para crear las tablas principales, las reglas de seguridad (RLS) y la vista pública.
3. Ejecuta [`supabase/security-hardening.sql`](supabase/security-hardening.sql) después del esquema. Es idempotente y también debe aplicarse a proyectos existentes para fijar el `search_path` de los disparadores y retirar su acceso RPC directo.
4. Ejecuta [`supabase/reading-sessions.sql`](supabase/reading-sessions.sql) para habilitar y proteger el guardado del Modo vela.
5. Copia `.env.example` como `.env.local` y rellena:
   - `VITE_SUPABASE_URL`: la URL de tu proyecto.
   - `VITE_SUPABASE_ANON_KEY` o `VITE_SUPABASE_PUBLISHABLE_KEY`: la clave pública del cliente (en *Project Settings → API*). La app acepta cualquiera de las dos.
6. Reinicia `npm run dev`.
7. Ejecuta también [`supabase/profile-media.sql`](supabase/profile-media.sql) para añadir los campos de personalización y el bucket público de imágenes con políticas que limitan las subidas a la carpeta de cada usuario.
8. En *Authentication* puedes desactivar la confirmación por correo mientras desarrollas, y añadir la URL de tu despliegue en la configuración de URLs.

> **Nunca** pongas la clave `service_role` en el frontend. La clave `anon` es pública por diseño: la seguridad real la imponen las políticas RLS del esquema.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación de producción en `dist/` |
| `npm run preview` | Sirve la compilación para probarla |
| `npm test` | Ejecuta las 32 pruebas (utilidades, almacén local y flujo completo de la interfaz) |
| `npm run test:db` | Prueba de integración contra Postgres con RLS (ver `scripts/db-test/README.md`) |

## Descubrir y hábitos de lectura

- **Descubrir** explora más de 40 géneros y subgéneros de Open Library, organizados en familias literarias como romance, fantasía, misterio, thriller, ciencia ficción, gótico, terror, aventura y narrativa. Puedes guardar títulos en «Quiero leer» sin salir de la experiencia.
- **Hábitos** muestra libros terminados por mes, la racha de días con entradas de diario o sesiones de lectura, páginas registradas y valoración media. Las sesiones añaden minutos y páginas avanzadas al libro.

Descubrir y la búsqueda utilizan Open Library y requieren conexión a internet.

## Estructura

```
src/
  data/         Capa de datos Supabase (Auth, RLS y persistencia)
  lib/          Open Library, exportación, calendario, sesiones y racha de lectura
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

## The Society: comunidad de lectura

La sección `/sociedad` reúne cuatro espacios: el salón para conversar sobre libros, clubes de lectura que puedes buscar por nombre o tema y filtrar por tus círculos, correspondencia privada y encuentros literarios. Para habilitar estas funciones con cuentas reales de Supabase, ejecuta en SQL Editor, en este orden:

1. `supabase/schema.sql`
2. `supabase/security-hardening.sql`
3. `supabase/reading-sessions.sql`
4. `supabase/social.sql`
5. `supabase/moderation.sql` (permisos para la cuenta moderadora)
6. `supabase/community.sql`
7. `supabase/profile-media.sql` (foto, portada y personalización del perfil)

`community.sql` crea clubes y membresías, mensajes directos con lectura restringida a emisor y destinatario, encuentros y asistentes. Los clubes permiten explorar todos los círculos, buscar por nombre o tema y consultar tus membresías. Las políticas RLS deben permanecer activas. No publiques nunca la clave `service_role` en el frontend.

La ruta `/moderacion` solo aparece para `benjaminrm38@gmail.com` y permite retirar publicaciones y comentarios. En Supabase, `moderation.sql` añade las mismas restricciones mediante RLS.

La aplicación requiere Supabase para autenticación, persistencia y funciones comunitarias. Sin credenciales muestra instrucciones de configuración.

## Dirección visual

Coffee & Candles utiliza un lenguaje editorial inspirado en una librería-cafetería: papel marfil, tinta espresso, acentos de latón y luz de vela. La interfaz prioriza la lectura y la exploración, con una jerarquía tipográfica serif para el contenido literario y sans serif para navegación y controles. Biblioteca, fichas, perfiles y comunidad comparten componentes visuales, estados accesibles y adaptación móvil.
