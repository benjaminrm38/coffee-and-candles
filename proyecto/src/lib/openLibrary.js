const SEARCH_URL = 'https://openlibrary.org/search.json'
const FIELDS = 'key,title,author_name,first_publish_year,cover_i,number_of_pages_median'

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

/**
 * Busca libros en Open Library.
 * Devuelve { docs, numFound, page } para poder paginar sin peticiones extra.
 */
export async function searchBooks(query, { signal, limit = 12, page = 1 } = {}) {
  const q = query.trim()
  if (q.length < 2) return { docs: [], numFound: 0, page }
  const params = new URLSearchParams({ q, limit: String(limit), page: String(page), fields: FIELDS })
  const res = await fetch(`${SEARCH_URL}?${params}`, { signal })
  if (!res.ok) throw new Error('No se pudo buscar en Open Library. Inténtalo de nuevo en un momento.')
  const data = await res.json()
  return {
    docs: (data.docs ?? []).map(normalizeDoc),
    numFound: data.numFound ?? 0,
    page,
  }
}
