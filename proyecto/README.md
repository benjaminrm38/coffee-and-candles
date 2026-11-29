# COFFEE & CANDLES

**Diario de lectura con perfil público opcional.** Guarda notas, citas y reseñas de cada libro que lees y publica solo lo que quieras compartir.

![Portada de COFFEE & CANDLES](docs/img/landing.png)

## Qué hace

- **Biblioteca personal** con estados (quiero leer, leyendo, leído), valoración de 1 a 5, progreso de lectura y fechas de inicio y fin automáticas.
- **Meta anual** de libros leídos, con contador.
- **Cuatro tipos de entrada** por libro: nota, cita (con página), reseña y diario de lectura. Se pueden editar.
- **Privado por defecto.** Cada entrada nace en «Solo yo» y se publica con un clic.
- **Perfil público** en `/u/tu_usuario`, con tus entradas públicas agrupadas por libro.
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
2. En el **SQL Editor**, pega todo el contenido de [`supabase/schema.sql`](supabase/schema.sql) y ejecútalo. Crea las tablas, las reglas de seguridad (RLS) y la vista pública.
3. Copia `.env.example` como `.env.local` y rellena:
   - `VITE_SUPABASE_URL`: la URL de tu proyecto.
   - `VITE_SUPABASE_ANON_KEY`: la clave `anon` / pública (en *Project Settings → API*; los nombres del menú pueden variar).
4. Reinicia `npm run dev`. El aviso amarillo de «Modo demo» desaparecerá.
5. En *Authentication* puedes desactivar la confirmación por correo mientras desarrollas, y añadir la URL de tu despliegue en la configuración de URLs.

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

## Estructura

```
src/
  data/         Capa de datos: localStore (demo) y supabaseStore, con la misma interfaz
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
