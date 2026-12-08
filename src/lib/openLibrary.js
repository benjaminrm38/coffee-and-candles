const SEARCH_URL = 'https://openlibrary.org/search.json'
const FIELDS = 'key,title,author_name,first_publish_year,cover_i,number_of_pages_median,edition_count'
// Candidatos que se piden a Open Library antes de ordenarlos por popularidad.
const CANDIDATES = 40

/** Convierte un resultado de Open Library al formato interno de la app. */
export function normalizeDoc(doc) {
  return {
    olKey: doc.key ?? null,
    title: doc.title ?? 'Sin título',
    authors: Array.isArray(doc.author_name) ? doc.author_name.slice(0, 3) : [],
    year: doc.first_publish_year ?? null,
    pages: doc.number_of_pages_median ?? null,
    coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : null,
  }
}

/** Minúsculas, sin tildes ni signos, para comparar títulos. */
export function normalizeText(text) {
  return (text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Ordena los resultados: primero los que tienen el título exacto de la búsqueda,
 * y después de más a menos conocido. El número de ediciones es el indicador de popularidad.
 */
export function rankDocs(query, docs) {
  const q = normalizeText(query)
  const exact = (doc) => (normalizeText(doc.title) === q ? 1 : 0)
  return [...docs].sort(
    (a, b) => exact(b) - exact(a) || (b.edition_count ?? 0) - (a.edition_count ?? 0),
  )
}

/**
 * Busca libros. Por defecto solo devuelve libros en español (código ISO 639-2 "spa").
 * Pasa `language: null` para buscar en cualquier idioma.
 */
/**
 * Parámetros de la consulta. El filtro de idioma va dentro de `q` (language:spa),
 * que es como lo documenta Open Library. Además, `lang=es` da más peso a las ediciones en español.
 */
export function buildSearchParams(query, { limit = CANDIDATES, language = 'spa' } = {}) {
  const q = query.trim()
  const solrQuery = language ? `${q} language:${language}` : q
  const params = new URLSearchParams({ q: solrQuery, limit: String(limit), fields: FIELDS })
  if (language === 'spa') params.set('lang', 'es')
  return params
}

export async function searchBooks(query, { signal, limit = 12, language = 'spa' } = {}) {
  const q = query.trim()
  if (q.length < 2) return []
  const params = buildSearchParams(q, { language })
  const res = await fetch(`${SEARCH_URL}?${params}`, { signal })
  if (!res.ok) throw new Error('No se pudo buscar en Open Library. Inténtalo de nuevo en un momento.')
  const data = await res.json()
  return rankDocs(q, data.docs ?? []).slice(0, limit).map(normalizeDoc)
}
