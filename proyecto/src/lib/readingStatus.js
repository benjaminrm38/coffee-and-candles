export const todayISO = (d = new Date()) => d.toISOString().slice(0, 10)

/** Cambios que se aplican a un libro cuando el lector cambia su estado (fechas y página final). */
export function statusPatch(book, status, today = todayISO()) {
  const patch = { status }
  if (status === 'leyendo') {
    patch.startedAt = book.startedAt ?? today
    patch.finishedAt = null
  }
  if (status === 'leido') {
    patch.startedAt = book.startedAt ?? today
    patch.finishedAt = book.finishedAt ?? today
    if (book.pages) patch.currentPage = book.pages
  }
  return patch
}

/** Porcentaje leído (0-100) o null si faltan datos. */
export function progressPercent(current, total) {
  if (!current || !total) return null
  return Math.min(100, Math.round((current / total) * 100))
}

/** Libros terminados durante un año concreto. */
export function booksReadInYear(books, year) {
  return books.filter((b) => b.status === 'leido' && (b.finishedAt ?? '').startsWith(String(year))).length
}

/** Meta anual válida (1-1000) o null. */
export function normalizeGoal(value) {
  if (value === '' || value === null || value === undefined) return null
  const n = Math.floor(Number(value))
  return Number.isFinite(n) && n >= 1 && n <= 1000 ? n : null
}
