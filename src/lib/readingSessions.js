/** Valida la duración y páginas de una sesión antes de guardarla en cualquier almacén. */
export function normalizeReadingSessionInput(durationSeconds, pagesRead = 0) {
  const duration = Number(durationSeconds)
  const pages = Number(pagesRead)
  if (!Number.isInteger(duration) || duration < 1 || duration > 86400) {
    throw new Error('La sesión debe durar entre 1 segundo y 24 horas.')
  }
  if (!Number.isInteger(pages) || pages < 0 || pages > 10000) {
    throw new Error('Las páginas leídas deben ser un número entero entre 0 y 10000.')
  }
  return { durationSeconds: duration, pagesRead: pages }
}
