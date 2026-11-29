# Hoja de ruta

Las marcadas con 🟢 son buenas primeras _issues_ para aprender React o recibir contribuciones.

## Hecho (v0.2)

Editar entradas, título por pantalla, modo oscuro, progreso de lectura, fechas automáticas, meta anual y borrado de cuenta. Detalle en `CHANGELOG.md`.

## Próximas

- 🟢 **Importar un JSON exportado** (la exportación ya existe; falta el camino de vuelta). Hay que conservar las fechas originales de cada entrada.
- 🟢 **Etiquetas** en las entradas y filtro por etiqueta. Requiere una columna `tags text[]` en `entries`.
- 🟢 **Paginación de la búsqueda** («Ver más resultados»): Open Library admite `page` y `limit`.
- 🟢 **Editar libros añadidos a mano**: cambiar título, autor y portada (URL).
- **Página pública de cada reseña** con enlace propio y metadatos para compartir (Open Graph). Para que las redes sociales los lean hace falta renderizado en servidor o una función que genere las etiquetas.
- **Estadísticas**: libros por mes, páginas leídas, valoración media.
- **Reiniciar una lectura** (releer un libro conservando el historial de lecturas anteriores).

## Ideas más grandes

- **Clubes de lectura**: grupos privados donde varios lectores comparten notas de un mismo libro.
- **Feed de seguidos**: seguir a otros lectores y ver sus publicaciones.
- **PWA** para usarla como app en el móvil, con funcionamiento sin conexión.
- **Internacionalización**: textos en varios idiomas (ahora todo está en español).
- **Importar desde Goodreads** (CSV).

## Deuda técnica conocida

- El inicio de sesión real (Supabase Auth) no tiene pruebas automáticas; los usuarios de las pruebas de integración se simulan con JWT.
- El trabajo `db-integration` de GitHub Actions está escrito, pero todavía no se ha ejecutado en GitHub.
- El CSS es un único archivo; si crece, dividirlo por componentes.
- Falta un límite de frecuencia (_rate limit_) en el registro; Supabase ofrece uno configurable.
