# COFFEE & CANDLES en Fiverr

Cómo convertir este proyecto en servicios que se pueden vender. Los precios son **sugerencias** para un vendedor sin reseñas; ajústalos según veas la respuesta. Fiverr cobra una comisión sobre cada venta (alrededor del 20 %), así que cuéntala al fijar precios.

> Regla básica: el gig debe describir solo lo que de verdad sabes entregar. No prometas funciones que no hayas probado ni inventes reseñas o clientes.

## Qué se vende

| Servicio                                                                               | Para quién                                                         | Por qué encaja contigo                                       |
| -------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ |
| **A. Web de diario de lectura o reseñas a medida** (gig principal)                     | Booktubers, bookstagrammers, clubes de lectura, librerías pequeñas | Es este proyecto, con tu marca y tus colores                 |
| **B. Despliegue de una app React/Vite con Docker + HTTPS en tu servidor** (gig rápido) | Cualquiera con una app lista y sin saber publicarla                | Usa tu perfil de servidores Linux y Docker; entrega en horas |
| **C. Extra para tu gig actual de servidores Linux**                                    | Compradores de tu gig de 29 €                                      | Subida de valor sin crear nada nuevo                         |

## Gig A: web de diario de lectura

**Título (máx. 80 caracteres):**
`I will build your custom reading diary or book review website with React`

**Descripción (borrador en inglés):**

> Do you review books, run a book club or just want your own reading journal online? I build clean, fast reading-diary websites where readers can save notes, quotes and reviews for every book, keep entries private or publish them on a public profile.
>
> **What you get**
>
> - A responsive website built with React and Supabase (login, database, public profile).
> - Book search with covers (Open Library), reading status and ratings.
> - Notes, quotes with page numbers, reviews and a reading log, private by default and editable at any time.
> - Reading progress, automatic start/finish dates and a yearly reading goal.
> - Light and dark mode.
> - Your own colors, name and logo.
> - Export of the whole diary to Markdown or JSON.
>
> **How I work**
> I start from an open-source project I maintain (link in my gallery), so you get a tested base instead of a blank page. I set up your database, deploy it and explain how to use it.
>
> **Please send me**
> Your preferred name, colors/logo (if any), and whether you want a custom domain.

**Paquetes (sugerencia):**

|                                               | Básico | Estándar | Premium |
| --------------------------------------------- | ------ | -------- | ------- |
| Precio orientativo                            | 60 €   | 120 €    | 220 €   |
| Entrega                                       | 3 días | 7 días   | 10 días |
| Marca (nombre, colores, logotipo)             | Sí     | Sí       | Sí      |
| Base de datos y despliegue en Vercel          | Sí     | Sí       | Sí      |
| Dominio propio                                | No     | Sí       | Sí      |
| Funciones a medida                            | 0      | 1        | 2       |
| Instalación en tu servidor con Docker y HTTPS | No     | No       | Sí      |
| Revisiones                                    | 1      | 2        | 3       |

**Ideas de «funciones a medida» que puedes ofrecer** (están en `ROADMAP.md`): etiquetas, estadísticas, paginación de búsqueda, importación desde Goodreads. Metas anuales, progreso y modo oscuro ya vienen incluidos. No ofrezcas ninguna que no hayas implementado antes.

**Etiquetas:** `react`, `web app`, `supabase`, `website`, `reading`.

**Preguntas para el comprador (Requirements):**

1. ¿Qué nombre tendrá la web?
2. ¿Tienes colores o logotipo? (puedes subirlos)
3. ¿Quieres dominio propio? ¿Cuál?
4. ¿Idioma de la interfaz? (ahora está en español; otros idiomas son un extra)

**FAQ del gig:**

- _¿Puedo ver una demo?_ Sí, enlace a la demo desplegada en la galería.
- _¿Los datos son míos?_ Sí, puedes exportarlos en cualquier momento y la base de datos queda en tu cuenta de Supabase.
- _¿Hay costes mensuales?_ El plan gratuito de Supabase y Vercel cubre un uso pequeño; si creces, esos servicios cobran directamente al cliente.

**Galería:** captura de escritorio, captura móvil, enlace a la demo y al repositorio de GitHub (las imágenes están en `docs/img`). Para la demo puedes usar `npm run build:demo` (ver `DESPLIEGUE.md`).

## Gig B: despliegue de tu app con Docker y HTTPS (para ingresos rápidos)

Es el servicio con menos barrera: no hay que crear nada nuevo, solo usar el `Dockerfile`, `nginx.conf` y la guía de Caddy de este proyecto, que valen para cualquier app Vite/React.

**Título:** `I will deploy your React or Vite app with Docker and HTTPS on your server`

**Qué incluye (sugerencia, a partir de 30-40 €):**

- Dockerfile de producción y `docker compose`.
- Nginx configurado para aplicaciones de una sola página.
- HTTPS automático con Caddy en tu dominio.
- Guía breve para actualizar la app.

**Antes de venderlo:** prueba el Docker de este proyecto de principio a fin en un servidor o máquina virtual tuya y anota los problemas que salgan. Los archivos están escritos, pero no se han ejecutado todavía.

## Gig C: extra para tu gig de servidores Linux

Añade a tu gig actual («I will set up and configure your linux server from scratch») un extra por unos 20-30 €: _«Deploy a web app with Docker + HTTPS»_. Se apoya en el mismo trabajo del gig B.

## Antes de publicar

- [ ] La demo está desplegada y funciona en móvil.
- [ ] El repositorio de GitHub tiene README con capturas.
- [ ] Has probado tú mismo el servicio B (Docker + HTTPS).
- [ ] Tienes claro qué haces y qué no (los extras se cobran aparte).
- [ ] Toda la comunicación y los pagos se hacen dentro de Fiverr.
