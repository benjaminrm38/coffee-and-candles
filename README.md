# Coffee & Candles

**Diario de lectura y comunidad literaria.** Guarda notas, citas y reseñas, descubre libros, conversa con otros lectores y únete a nuestro Discord. Tu diario es privado por defecto: tú decides qué compartir.

🌐 **Web:** https://coffee-and-candles.vercel.app
💬 **Comunidad:** https://coffee-and-candles.vercel.app/comunidad

![Portada de Coffee & Candles](docs/img/landing.png)

---

## Índice

1. [Qué hace](#qué-hace)
2. [Mapa de la web](#mapa-de-la-web)
3. [Stack](#stack)
4. [Puesta en marcha en local](#puesta-en-marcha-en-local)
5. [Variables de entorno](#variables-de-entorno)
6. [Base de datos (Supabase)](#base-de-datos-supabase)
7. [Autenticación y protección contra bots](#autenticación-y-protección-contra-bots)
8. [Correo: SMTP con Brevo](#correo-smtp-con-brevo)
9. [Moderación](#moderación)
10. [Comunidad en Discord](#comunidad-en-discord)
11. [Despliegue en Vercel](#despliegue-en-vercel)
12. [Pruebas y CI](#pruebas-y-ci)
13. [Estructura del proyecto](#estructura-del-proyecto)
14. [Seguridad](#seguridad)

---

## Qué hace

- **Biblioteca personal** con estados (quiero leer, leyendo, leído), valoración de 1 a 5, progreso de lectura, fechas automáticas y sesiones temporizadas con el **Modo vela**.
- **Meta anual** de libros leídos, con contador.
- **Cuatro tipos de entrada** por libro: nota, cita (con página), reseña y diario de lectura. Se pueden editar.
- **Privado por defecto.** Cada entrada nace en «Solo yo» y se publica con un clic.
- **Perfil público** en `/u/tu_usuario`, con foto, portada, biografía, cita favorita, color de identidad y entradas públicas agrupadas por libro.
- **The Society** (`/sociedad`): un espacio comunitario con publicaciones, comentarios y encuentros.
- **Descubrir** (`/descubrir`): explora más de 40 géneros de Open Library y guarda títulos en «Quiero leer».
- **Búsqueda de libros** (`/buscar`) con portadas, gracias a [Open Library](https://openlibrary.org/developers/api). No necesita clave de API.
- **Hábitos de lectura:** libros terminados por mes, racha de días, páginas registradas y valoración media.
- **Exportación** de todo tu diario en Markdown o JSON, y **borrado de cuenta** con todos sus datos.
- **Moderación** (`/moderacion`) para el equipo: revisar contenido, suspender cuentas y consultar un registro de acciones.
- **Comunidad en Discord** (`/comunidad`): página pública con la invitación al servidor.
- **Modo oscuro** automático o a elección, y pensado para ser accesible.
- **Seguridad y confianza** (`/seguridad`): explicación pública de cómo protegemos los datos.

## Mapa de la web

| Ruta | Acceso | Qué es |
| --- | --- | --- |
| `/` | Público | Portada. Si ya has entrado, te lleva a tu biblioteca |
| `/entrar` | Público | Crear cuenta, entrar y recuperar contraseña (con verificación anti-bots) |
| `/restablecer` | Público | Cambiar la contraseña desde el enlace del correo |
| `/comunidad` | Público | Bienvenida y acceso al Discord |
| `/seguridad` | Público | Seguridad y confianza |
| `/u/:username` | Público | Perfil público de un lector |
| `/biblioteca` | Con sesión | Tu biblioteca y tu meta anual |
| `/descubrir` | Con sesión | Explorar libros por género |
| `/sociedad` | Con sesión | The Society |
| `/buscar` | Con sesión | Añadir un libro |
| `/libro/:bookId` | Con sesión | Entradas, progreso y sesiones de un libro |
| `/ajustes` | Con sesión | Perfil, privacidad, exportación y borrado de cuenta |
| `/moderacion` | Solo moderadores | Panel de moderación |

En el menú superior verás "Comunidad" y "Seguridad y confianza". El pie de página también enlaza a ambas.

## Stack

- **Frontend:** React 18, Vite 7, React Router
- **Datos y autenticación:** Supabase (Postgres, Auth, Storage, RLS)
- **Protección anti-bots:** Cloudflare Turnstile
- **Correo transaccional:** Brevo (SMTP)
- **Libros:** Open Library
- **Hosting:** Vercel
- **Pruebas:** Vitest, Testing Library, Postgres + PostgREST para la integración con RLS

## Puesta en marcha en local

```bash
npm install
cp .env.example .env.local   # rellena las variables (ver más abajo)
npm run dev
```

Sin variables de Supabase, la app muestra una pantalla de configuración y no guarda datos.

## Variables de entorno

Se definen en `.env.local` (local) y en **Vercel → Settings → Environment Variables** (producción y preview).

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Sí | URL de tu proyecto de Supabase |
| `VITE_SUPABASE_PUBLISHABLE_KEY` o `VITE_SUPABASE_ANON_KEY` | Sí (una de las dos) | Clave pública del cliente. **Nunca** pongas la `service_role` |
| `VITE_TURNSTILE_SITE_KEY` | Recomendada | Site key pública de Cloudflare Turnstile. Sin ella no se muestra el captcha |

Las variables que empiezan por `VITE_` se incluyen en el código del navegador. Son públicas por diseño: la seguridad real la imponen las políticas RLS de la base de datos.

**Importante:** en Vite, las variables se incluyen en el build. Si cambias una en Vercel, tienes que volver a desplegar.

## Base de datos (Supabase)

### Proyecto nuevo

Ejecuta los archivos de `supabase/` en el **SQL Editor**, en este orden:

1. `schema.sql`: tablas principales, RLS, vista pública, triggers y borrado de cuenta.
2. `security-hardening.sql`: endurecimiento de funciones y permisos. Es idempotente.
3. `reading-sessions.sql`: sesiones de lectura del Modo vela.
4. `social.sql`: publicaciones y comentarios de The Society.
5. `community.sql`: mensajes directos y funciones de comunidad.
6. `profile-media.sql`: campos de personalización del perfil y bucket de imágenes.
7. `moderation.sql`: moderadores, registro de acciones y suspensiones.
8. `hardening-triggers.sql`: `search_path` fijo en triggers y permisos RPC retirados.

La prueba automática de CI (`.github/workflows/ci.yml`) aplica un subconjunto de estos archivos en ese mismo orden. Si añades una migración nueva, revisa también el workflow.

### Proyecto existente

Los archivos ya aplicados son idempotentes en la mayoría de los casos, pero **no vuelvas a ejecutar** los marcados como «YA APLICADO» en su cabecera sin revisarlos antes.

### Configuración en el panel de Supabase

- **Authentication → Providers → Email:** activa **Confirm email** (en producción debe estar activo).
- **Authentication → URL Configuration:** añade `https://coffee-and-candles.vercel.app` como Site URL y como Redirect URL (incluye `/restablecer`).
- **Authentication → Attack protection:** activa CAPTCHA con Turnstile (ver siguiente sección).
- **Authentication → Emails → SMTP Settings:** configura Brevo (ver sección de correo).
- **Authentication → Providers → Email:** activa **Leaked password protection** cuando sea posible.

## Autenticación y protección contra bots

- Registro e inicio de sesión con **correo y contraseña**. La contraseña debe tener al menos 8 caracteres.
- Al registrarte, recibes un correo de confirmación. Hasta que lo confirmes, no puedes entrar.
- La recuperación de contraseña envía un enlace que lleva a `/restablecer`.
- Los tres formularios (registro, login y recuperación) muestran un **widget de Turnstile**. Cada token sirve una sola vez, así que el widget se reinicia tras cada envío.

### Configurar Turnstile

1. En el panel de Cloudflare, ve a **Turnstile** y crea un widget.
2. En **Hostnames**, añade exactamente `coffee-and-candles.vercel.app` y `localhost`, sin `https://` ni barra final.
3. Copia la **Site key** y guárdala como `VITE_TURNSTILE_SITE_KEY` en Vercel (producción y preview). Vuelve a desplegar después.
4. Copia la **Secret key** y pégala solo en Supabase: **Authentication → Attack protection → CAPTCHA → Turnstile**.

**Orden seguro:** primero despliega el código con la Site key y después activa el CAPTCHA en Supabase. Si lo activas antes, el registro y el login de la versión anterior dejarán de funcionar.

Error `110200` en el widget: el dominio no está en la lista de hostnames del widget.

## Correo: SMTP con Brevo

El correo por defecto de Supabase solo envía a los miembros del equipo del proyecto, así que **para usuarios reales es obligatorio un SMTP propio**. Usamos Brevo en su plan gratuito, que no necesita dominio propio.

1. Crea una cuenta en Brevo y **verifica tu correo como remitente** (Senders).
2. Crea una **clave SMTP** en *SMTP & API*. Brevo la muestra una sola vez.
3. En Supabase, **Authentication → Emails → SMTP Settings**, activa el SMTP personalizado:
   - Host: `smtp-relay.brevo.com`
   - Puerto: `587`
   - Usuario: el login SMTP que muestra Brevo
   - Contraseña: la clave SMTP
   - Sender email: el correo verificado en Brevo
   - Sender name: `Coffee & Candles`
4. Prueba registrándote con un correo que no sea de tu equipo.

Si cambias el remitente en el futuro, verifica el nuevo en Brevo antes de guardarlo en Supabase.

## Moderación

El panel `/moderacion` solo aparece para cuentas que estén en la tabla `moderators`. La comprobación se hace en la base de datos (`is_moderator()`), no en el navegador.

**Pestañas:**
- **Resumen:** contadores de usuarios, suspendidos, publicaciones y comentarios.
- **Contenido:** publicaciones y comentarios de The Society, con borrado. Cada borrado pide un motivo.
- **Usuarios:** búsqueda y suspensión o reactivación de cuentas. Cada suspensión pide un motivo.
- **Registro:** historial de acciones de moderación, con motivo y fecha.

**Reglas:**
- Todo borrado y toda suspensión pasan por funciones que registran la acción. No hay borrado directo para moderadores.
- Un moderador no puede suspenderse a sí mismo ni a otro moderador.
- Un usuario suspendido no puede publicar, comentar ni enviar mensajes.
- Un usuario no puede quitarse su propia suspensión: lo bloquea un trigger.

**Añadir un moderador:** en el SQL Editor, con el `id` de la cuenta (lo ves en *Authentication → Users*):

```sql
insert into public.moderators (user_id) values ('UUID-DEL-USUARIO') on conflict do nothing;
```

**Quitar un moderador:** borra su fila de `public.moderators`.

## Comunidad en Discord

La página `/comunidad` muestra la bienvenida y un botón para entrar al servidor. El enlace de invitación está en `src/pages/CommunityPage.jsx`, en la constante `DISCORD_INVITE_URL`.

Si cambias la invitación, comprueba antes que sigue activa y que apunta al servidor correcto. Las invitaciones de Discord pueden caducar o revocarse.

## Despliegue en Vercel

- **Producción:** cada commit en `main` se despliega automáticamente.
- **Previews:** cada PR tiene una URL de vista previa.
- `vercel.json` reescribe todas las rutas a `index.html`, así que las URLs directas (por ejemplo `/comunidad`) funcionan.
- **Dominio principal:** `coffee-and-candles.vercel.app` debe apuntar al último despliegue de producción. Si después de un merge sigue sirviendo una versión antigua, reasigna el alias en Vercel al despliegue más reciente.
- **Variables de entorno:** cámbialas en Vercel y vuelve a desplegar.

### Flujo recomendado

1. Crea una rama desde `main`.
2. Haz los cambios y abre un PR.
3. Espera a que pasen los tests y el build de CI.
4. Revisa la vista previa de Vercel.
5. Fusiona el PR a `main`.
6. Comprueba `https://coffee-and-candles.vercel.app` y las rutas que hayas tocado.

## Pruebas y CI

```bash
npm run build      # compilación de producción en dist/
npm test           # tests de utilidades, almacén, flujos de interfaz (44 pruebas)
npm run test:db    # integración con Postgres y RLS (ver scripts/db-test/README.md)
```

El workflow `.github/workflows/ci.yml` ejecuta build, tests y la integración con Postgres en cada push y PR.

## Estructura del proyecto

```
src/
  App.jsx             Rutas
  main.jsx            Punto de entrada
  components/         Layout, RequireAuth, RequireModerator, EntryCard, BookCover…
  context/            AuthContext (sesión, perfil y estado de moderador)
  data/               Capa de datos: supabaseStore.js y moderationStore.js
  hooks/              usePageTitle, useTheme…
  lib/                Open Library, exportación, calendario, sesiones, racha
  pages/              Una pantalla por ruta (ver el mapa de la web)
  styles/             CSS con tokens de color y tipografía
supabase/             Esquema, migraciones y endurecimiento de la base de datos
scripts/db-test/      Entorno para probar el esquema con Postgres
public/               Iconos, manifiesto web y robots.txt
tests/                Vitest + Testing Library
docs/                 Arquitectura, diseño y despliegue
```

Más detalle en [`docs/ARQUITECTURA.md`](docs/ARQUITECTURA.md).

## Seguridad

- **RLS en todas las tablas** con datos de usuario. La clave pública sola no permite leer ni escribir datos ajenos.
- **Funciones `SECURITY DEFINER`** con `search_path` fijo y permisos explícitos. Las funciones de moderación comprueban `is_moderator()` antes de actuar.
- **Sin borrado directo** de contenido ajeno: todo pasa por funciones que registran la acción.
- **Protección anti-bots** en registro, login y recuperación (Turnstile).
- **Confirmación de correo** obligatoria.

Pendiente: activar la protección contra contraseñas filtradas en Supabase.

Para reportar una vulnerabilidad, consulta [`SECURITY.md`](SECURITY.md).

## Licencia

Ver [`LICENSE`](LICENSE).
