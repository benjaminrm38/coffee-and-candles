import { KINDS, STATUSES } from './constants.js'
import { newId, normalizePage, normalizeRating } from './utils.js'

const KIND_VALUES = KINDS.map((k) => k.value)
const STATUS_VALUES = STATUSES.map((s) => s.value)
const VISIBILITY_VALUES = ['privada', 'publica']

/** Clave para detectar duplicados: título y autor sin mayúsculas, tildes ni espacios sobrantes. */
export function bookKey(book) {
  const norm = (t) =>
    String(t ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/\s+/g, ' ')
      .trim()
  const authors = Array.isArray(book.authors) ? book.authors.map(norm).join('|') : norm(book.authors)
  return `${norm(book.title)}::${authors}`
}

const isoOrNull = (v) => (typeof v === 'string' && !Number.isNaN(new Date(v).getTime()) ? v : null)
const isoOr = (v, fallback) => isoOrNull(v) ?? fallback
const dateOrNull = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null)

/**
 * Lee el JSON exportado por Ajustes ({ profile, books, entries }).
 * Devuelve los libros y entradas válidos, y una lista de errores legibles para lo descartado.
 * Nunca lanza excepciones: un archivo inválido se describe en `errores`.
 */
export function parseDiaryJson(texto) {
  const errores = []
  let data
  try {
    data = JSON.parse(texto)
  } catch {
    return { libros: [], entradas: [], errores: ['El archivo no es un JSON válido.'] }
  }
  if (!data || typeof data !== 'object' || !Array.isArray(data.books)) {
    return { libros: [], entradas: [], errores: ['El archivo no parece una exportación del diario (falta la lista de libros).'] }
  }

  const libros = []
  const idsValidos = new Set()
  data.books.forEach((b, i) => {
    const title = typeof b?.title === 'string' ? b.title.trim() : ''
    if (!title) {
      errores.push(`Libro ${i + 1}: sin título, se omite.`)
      return
    }
    const id = typeof b.id === 'string' ? b.id : null
    if (id) idsValidos.add(id)
    libros.push({
      oldId: id,
      olKey: typeof b.olKey === 'string' ? b.olKey : null,
      title,
      authors: Array.isArray(b.authors) ? b.authors.filter((a) => typeof a === 'string') : [],
      coverUrl: typeof b.coverUrl === 'string' ? b.coverUrl : null,
      year: Number.isInteger(b.year) ? b.year : null,
      pages: normalizePage(b.pages),
      currentPage: normalizePage(b.currentPage),
      status: STATUS_VALUES.includes(b.status) ? b.status : 'pendiente',
      rating: normalizeRating(b.rating),
      startedAt: dateOrNull(b.startedAt),
      finishedAt: dateOrNull(b.finishedAt),
      createdAt: isoOr(b.createdAt, new Date().toISOString()),
    })
  })

  const entradas = []
  const entriesRaw = Array.isArray(data.entries) ? data.entries : []
  entriesRaw.forEach((e, i) => {
    const body = typeof e?.body === 'string' ? e.body.trim() : ''
    if (!body) {
      errores.push(`Entrada ${i + 1}: sin texto, se omite.`)
      return
    }
    if (!idsValidos.has(e.bookId)) {
      errores.push(`Entrada ${i + 1}: su libro no está en el archivo, se omite.`)
      return
    }
    const createdAt = isoOr(e.createdAt, new Date().toISOString())
    entradas.push({
      oldBookId: e.bookId,
      kind: KIND_VALUES.includes(e.kind) ? e.kind : 'nota',
      body,
      page: normalizePage(e.page),
      visibility: VISIBILITY_VALUES.includes(e.visibility) ? e.visibility : 'privada',
      createdAt,
      updatedAt: isoOr(e.updatedAt, createdAt),
    })
  })

  return { libros, entradas, errores }
}

/**
 * Prepara la importación contra la biblioteca actual.
 * - Omite libros que ya existen (mismo título y autor), tanto en la biblioteca como dentro del archivo.
 * - Las entradas de un libro omitido se enlazan al libro existente, no se pierden.
 * - Reasigna ids nuevos a los libros y entradas que sí se importan.
 * Devuelve { nuevosLibros, nuevasEntradas, omitidos } para que la capa de datos los guarde.
 */
export function planImport(parsed, existingBooks = []) {
  const porClave = new Map()
  for (const b of existingBooks) porClave.set(bookKey(b), b.id)

  const idPorViejo = new Map()
  const nuevosLibros = []
  let omitidos = 0

  for (const libro of parsed.libros) {
    const key = bookKey(libro)
    if (porClave.has(key)) {
      if (libro.oldId) idPorViejo.set(libro.oldId, porClave.get(key))
      omitidos += 1
      continue
    }
    const id = newId()
    porClave.set(key, id)
    if (libro.oldId) idPorViejo.set(libro.oldId, id)
    nuevosLibros.push({ ...libro, id })
  }

  const nuevasEntradas = []
  for (const e of parsed.entradas) {
    const bookId = idPorViejo.get(e.oldBookId)
    if (!bookId) continue
    nuevasEntradas.push({ ...e, id: newId(), bookId })
  }

  return { nuevosLibros, nuevasEntradas, omitidos }
}
