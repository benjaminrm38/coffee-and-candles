# Contribuir

¡Gracias por querer ayudar! Esta guía explica cómo trabajar en el proyecto.

## Puesta en marcha

```bash
npm install
npm run dev        # modo demo, sin configurar nada
```

Para probar con una base de datos real, copia `.env.example` como `.env.local` y sigue la sección de Supabase del `README.md`.

## Antes de enviar un cambio

```bash
npm run check      # lint + formato + pruebas + compilación
```

- `npm run format` aplica el formato automáticamente (Prettier).
- `npm run lint` revisa el código (ESLint).
- Si cambias `supabase/schema.sql`, debe seguir siendo **repetible** (se puede ejecutar dos veces sin errores) y conservar los datos existentes. Pruébalo con `npm run test:db` (ver `scripts/db-test/README.md`).

## Convenciones

- **Textos de la interfaz** en español de España, tono directo, mayúscula solo al inicio.
- **La app habla siempre con `store`** (`src/data`), nunca con Supabase directamente desde una página. Si añades una operación, impleméntala en `localStore.js` y en `supabaseStore.js` con la misma firma.
- **Privado por defecto**: nada es público salvo que la persona lo decida.
- Cada función nueva lleva su prueba. Los flujos de interfaz se prueban en `tests/app.smoke.test.jsx`.
- Colores y tipografías, siempre desde los tokens de `src/styles/index.css`.

## Mensajes de commit

Una línea clara en imperativo, con prefijo opcional: `feat:`, `fix:`, `docs:`, `chore:`.
Ejemplo: `fix: la biblioteca salía vacía al probar con ejemplos`.

## Ramas y pull requests

Trabaja en una rama (`feat/etiquetas`), abre un pull request contra `main` y rellena la plantilla. El CI debe estar en verde.
