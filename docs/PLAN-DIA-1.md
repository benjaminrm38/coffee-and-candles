# Plan del primer día (lunes 30 de noviembre)

Objetivo del día: **tener Coffee & Candles funcionando con base de datos real, subida a GitHub y desplegada**, y haber hecho **un cambio propio** para entender el código.

## Cuándo hacerlo

Tu horario tiene clase de programación y React de 9:00 a 14:00. Tienes dos formas de encajarlo:

- **Plan A (si esa mañana la tienes libre):** bloques 1 a 7 de 9:00 a 14:00.
- **Plan B (lo más probable):** usa la tarde, de 15:15 a 18:45 (la autoescuela empieza a las 19:00). Ejecuta los bloques 1 a 5 ese día y deja el 6 y el 7 para el martes por la tarde.

Si en clase estáis con React, puedes aprovechar el bloque 2 (recorrido del código) como práctica allí.

## Bloques

### 1. Arrancar el proyecto (30 min)
```bash
unzip coffee-and-candles.zip && cd coffee-and-candles
npm install
npm test          # deben pasar las 32 pruebas (y 8 quedan omitidas: son las de base de datos)
npm run dev       # modo demo
```
Entra con cualquier correo, carga los libros de ejemplo y prueba todo: añadir nota, publicar, ver el perfil, descargar el diario.

### 2. Recorrido por el código (45 min)
Léelo en este orden. En cada archivo, anota una duda y búscala:

1. `src/data/index.js` → cómo se elige el almacén.
2. `src/data/localStore.js` → lo que hace la app en modo demo.
3. `src/context/AuthContext.jsx` → `useState`, `useEffect` y contexto en acción.
4. `src/App.jsx` → rutas y rutas protegidas.
5. `src/pages/BookPage.jsx` → la pantalla más completa (carga, formulario, lista).
6. `src/components/EntryCard.jsx` → componente de presentación.

Pregúntate en cada uno: «¿qué pasaría si borro esta línea?». Pruébalo y mira el error.

### 3. Base de datos real con Supabase (30 min)
Sigue la sección «Conectar una base de datos real» del `README.md`. Al terminar, el aviso amarillo de modo demo debe desaparecer.

### 4. Probar con cuenta real (20 min)
Crea dos cuentas (una en ventana normal y otra en privada) y comprueba:
- La entrada privada de una cuenta no se ve desde la otra.
- La publicada sí se ve en `/u/usuario` incluso sin sesión.

### 5. Subir a GitHub (20 min)
```bash
git init -b main
git add .
git commit -m "feat: estructura inicial de Coffee & Candles"
git remote add origin https://github.com/TU_USUARIO/coffee-and-candles.git
git push -u origin main
```
Comprueba que **`.env.local` no se ha subido** (está en `.gitignore`). Después:

- [ ] Descripción corta del repositorio y *topics*: `react`, `vite`, `supabase`, `reading-diary`, `spanish`.
- [ ] Las capturas de `docs/img` se ven en el README.
- [ ] Crea 3 *issues* desde `docs/ROADMAP.md` con la etiqueta `good first issue`.
- [ ] Comprueba que el CI (pestaña *Actions*) sale en verde.

### 6. Desplegar (20 min)
Sigue `docs/DESPLIEGUE.md`, opción Vercel. Pon la URL pública en el README y en la descripción del repositorio.

### 7. Tu primera mejora (60 min o más)
Elige una (de menor a mayor dificultad):

1. **Paginación de la búsqueda** («Ver más resultados») en `SearchPage` y `openLibrary.js`.
2. **Editar libros añadidos a mano** (título, autor): formulario en `BookPage` y `store.books.update`.
3. **Etiquetas en las entradas**: columna `tags text[]` en SQL, almacenes, formulario y filtro.

Haz una rama, un commit con mensaje claro y un *pull request* contra tu propio repositorio. Así practicas el flujo real de trabajo.

## Cierre del día (10 min)

- [ ] README con enlace a la demo desplegada.
- [ ] Anota qué entendiste, qué no y qué quieres cambiar mañana.

## Después: convertirlo en ingresos

Cuando el repositorio y la demo estén online, abre `docs/FIVERR.md`: contiene el texto del gig, los paquetes y un servicio rápido de despliegue pensado para conseguir tus primeros 20-50 €.
