# Hoja de ruta

La prioridad del proyecto es que lectores puedan llevar su diario y encontrarse alrededor de los libros. Las funciones marcadas como «hechas» están disponibles en la aplicación; las próximas se implementarán por fases, conservando la privacidad y la compatibilidad con Supabase.

## Hecho

- Diario por libro con notas, citas, reseñas, entradas privadas y publicación selectiva.
- Biblioteca con estados, progreso, valoraciones, metas, estadísticas, racha y Modo vela.
- Descubrir títulos por género con datos de Open Library.
- Perfiles personalizables y estantería destacada.
- The Society con publicaciones, comentarios, seguidores, correspondencia, encuentros y clubes.
- Búsqueda de clubes por nombre, tema y lector fundador; filtro entre todos los clubes y los círculos propios.
- Persistencia en Supabase con políticas RLS y pruebas de integración.

Detalle de cambios en `CHANGELOG.md`.

## Próximas mejoras

1. **Lectura compartida por club**: proponer el libro del mes, fechas de lectura y conversación organizada por club. Requiere una migración aditiva con RLS.
2. **Importar el diario** desde un JSON exportado o un CSV de Goodreads, conservando fechas y evitando duplicados.
3. **Etiquetas para notas y citas**, con búsqueda en el diario.
4. **Relecturas**: guardar varias ediciones de lectura del mismo libro sin perder el historial.
5. **Tarjetas de cita y resumen anual** listos para compartir, con controles claros de privacidad.
6. **PWA** instalable con lectura y escritura sin conexión, sincronizando cambios al recuperar la red.
7. **Internacionalización** en español e inglés.

## Deuda técnica

- Añadir pruebas de integración de la autenticación real y de políticas para los nuevos flujos de clubes.
- Dividir el CSS global gradualmente cuando una pantalla necesite cambios sustanciales.
- Configurar límites de frecuencia y protección anti-spam en el registro.
- Mantener las pruebas de integración Postgres y compilación en CI.
