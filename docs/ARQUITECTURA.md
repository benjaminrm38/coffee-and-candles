# Arquitectura

## Visión general

Aplicación de una sola página (SPA) en **React 18 + Vite**, con rutas de **React Router** y una capa de datos intercambiable. No hay servidor propio: el navegador habla con Supabase (Postgres + Auth) o, en modo demo, con `localStorage`.

```
Páginas (src/pages)
   │  usan
   ▼
AuthContext  ──►  store  (src/data/index.js)
                   ├── supabaseStore  → Supabase (Postgres + RLS + Auth)
                   └── localStore     → localStorage (modo demo)
```

## Decisión clave: la capa `store`

Las páginas **nunca** importan Supabase. Solo hablan con `store`, que elige el almacén según las variables de entorno:

- Con `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` → `supabaseStore`.
- Sin ellas → `localStore` (modo demo).

Por qué importa:

- Se puede probar la app entera sin backend (las pruebas de `tests/` corren en modo demo).
- Cualquiera puede clonar el repositorio y verlo funcionar al instante.
- Cambiar de proveedor (Firebase, API propia…) solo exige escribir otro almacén con la misma interfaz.

### Interfaz del almacén

| Área | Métodos |
| --- | --- |
| `auth` | `getSession`, `onAuthChange`, `signUp`, `signIn`, `signOut` |
| `profiles` | `get`, `getByUsername`, `update` |
| `books` | `list`, `get`, `add`, `update`, `remove` |
| `entries` | `listByBook`, `listAll`, `add`, `update`, `remove` |
| `readingSessions` | `listByBook`, `listAll`, `add` |
| `publicFeed` | `listByUsername` |

Todos devuelven promesas y objetos en `camelCase`; `supabaseStore` traduce desde/hacia `snake_case`. Las sesiones se habilitan con `supabase/reading-sessions.sql` y actualizan el progreso dentro de una sola transacción.

## Modelo de datos

```
auth.users ─1:1─ profiles ─1:N─ books ─1:N─ entries
                    └──────────────1:N─────────┘
```

- `profiles`: `username` único (`^[a-z0-9_]{3,24}$`), nombre visible, presentación y meta anual.
- `books`: datos del libro, estado, valoración (1-5), progreso (`pages`, `current_page`), fechas y clave de Open Library. Único por `(user_id, ol_key)`.
- `entries`: `kind` (nota, cita, resena, diario), texto, página opcional y `visibility` (privada por defecto, o publica).

## Seguridad

La seguridad **no** depende del código del frontend, sino de las políticas **RLS** de Postgres en `supabase/schema.sql`:

| Recurso | Quién lo ve | Quién lo modifica |
| --- | --- | --- |
| Perfil | Cualquiera | Solo su dueño |
| Libro | Su dueño; el resto solo si tiene alguna entrada pública | Solo su dueño |
| Entrada | Su dueño; el resto solo si es pública | Solo su dueño |

Además:

- Un *trigger* impide insertar entradas en libros de otro usuario.
- La función `delete_my_account()` solo borra al usuario que la llama.
- La vista `public_entries` usa `security_invoker = true`, así que nunca expone más de lo que permiten las políticas.
- El esquema se ha probado con dos usuarios y un visitante anónimo: ver, editar, borrar y suplantar entradas ajenas falla como debe.

## Interfaz y diseño

Un único CSS (`src/styles/index.css`) con tokens en `:root`. Ver [`DISENO.md`](DISENO.md).

## Pruebas

- `tests/utils.test.js`: utilidades, normalización de Open Library y exportación Markdown.
- `tests/localStore.test.js`: reglas del almacén (privacidad, duplicados, borrado en cascada).
- `tests/readingStatus.test.js`: fechas automáticas, progreso y metas.
- `tests/app.smoke.test.jsx`: flujos completos con la interfaz real (registro, edición, borrado con confirmación, progreso, meta anual y borrado de cuenta).
- `tests/integration/supabaseStore.pg.test.js`: `supabaseStore` contra Postgres + PostgREST con RLS activa (dos usuarios y un anónimo). Se omite sin `PGREST_URL`.

## Lo que aún no está cubierto

- El inicio de sesión real (Supabase Auth / GoTrue): las pruebas de integración simulan usuarios con JWT.
- Los archivos Docker no se han ejecutado con Docker (sí se probó `nginx.conf` con nginx real).
- El trabajo `db-integration` del CI está escrito pero aún no se ha ejecutado en GitHub.
