# Despliegue

> Antes de desplegar, asegúrate de que `npm test` y `npm run build` pasan en tu máquina.

## Opción 1: Vercel (la más rápida)

1. Sube el repositorio a GitHub.
2. En Vercel, **Add New → Project** e importa el repositorio. Detecta Vite sola.
3. En _Environment Variables_ añade `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (o la antigua `VITE_SUPABASE_ANON_KEY`).
4. Despliega. `vercel.json` ya redirige todas las rutas a `index.html`.
5. Vuelve a Supabase y añade la URL final en la configuración de URLs de _Authentication_ (si no, los enlaces de confirmación por correo no te traerán de vuelta).

## Opción 2: Netlify

Igual que Vercel: comando `npm run build`, carpeta de salida `dist` y las dos variables. `public/_redirects` ya contiene la regla de rutas.

## Opción 3: Docker en tu propio servidor

Esta opción encaja con administración de servidores Linux y es la que más valor aporta como servicio.

```bash
# En el servidor, dentro de la carpeta del proyecto
cp .env.example .env        # rellena las dos variables VITE_*
docker compose up -d --build
```

La app queda en `http://IP_DEL_SERVIDOR:8080`.

> Las variables `VITE_*` se incorporan **al compilar**. Si las cambias, hay que reconstruir con `docker compose up -d --build`.

### HTTPS con Caddy

Para servirla en tu dominio con certificado automático, deja Docker escuchando solo en local (en `docker-compose.yml`, cambia `"8080:80"` por `"127.0.0.1:8080:80"`) e instala Caddy con este `Caddyfile`:

```
diario.tudominio.com {
    reverse_proxy 127.0.0.1:8080
}
```

El dominio debe apuntar con un registro `A` a la IP del servidor, y los puertos 80 y 443 deben estar abiertos en el cortafuegos.

### Copias de seguridad

Los datos viven en Supabase, no en el contenedor. Programa una copia periódica con `pg_dump` (cadena de conexión en _Project Settings → Database_) o con las copias que ofrezca tu plan de Supabase.

## Lista de comprobación tras desplegar

- [ ] La página carga y **no** muestra el aviso de «Modo demo».
- [ ] Puedes crear una cuenta, entrar y guardar una nota.
- [ ] Una entrada publicada aparece en `/u/tu_usuario` y se ve sin iniciar sesión (prueba en una ventana privada).
- [ ] Una entrada privada **no** aparece en el perfil público.
- [ ] Recargar una ruta interna (por ejemplo `/biblioteca`) no da 404.

## Demostración en un solo archivo

`npm run build:demo` genera `dist-demo/index.html`: toda la app dentro de un único archivo, en modo demo, sin servidor ni base de datos (la navegación vive en memoria y la búsqueda en Open Library está desactivada). Sirve como enlace de demostración para tu portfolio o galería de Fiverr; se puede abrir incluso con doble clic.

## Estado de la verificación

- **`nginx.conf`**: probado con nginx real (rutas internas devuelven la app, caché larga en `/assets/`, 404 real para archivos inexistentes y cabeceras de seguridad).
- **`Dockerfile` y `docker-compose.yml`**: escritos con la configuración estándar, pero **no se han podido ejecutar** (no había Docker). Pruébalos primero en local con `docker compose up --build` y corrige lo que haga falta antes de ofrecerlo a un cliente.

## Cabeceras de seguridad

`vercel.json` ya incluye las cabeceras y la política de contenido (CSP). Si algo deja de cargar tras un cambio (por ejemplo un dominio propio para Supabase), abre la consola del navegador: los bloqueos aparecen como «Refused to connect…». Añade el dominio a `connect-src`.

## Recuperar contraseña

Para que el enlace del correo vuelva a tu web, en Supabase → _Authentication → URL Configuration_ la **Site URL** debe ser la dirección de tu web y las **Redirect URLs** deben incluir `https://tu-dominio/**` (así cubre `/restablecer`).
