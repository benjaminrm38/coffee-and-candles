const DAY_MS = 24 * 60 * 60 * 1000

function localDayNumber(value) {
  const date = value instanceof Date ? value : new Date(value)
  if (!Number.isFinite(date.getTime())) return null
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)
}

/** Devuelve libros terminados en cada mes del año indicado, en orden enero-diciembre. */
export function booksReadByMonth(books, year) {
  const counts = Array(12).fill(0)
  for (const book of books) {
    if (book.status !== 'leido' || typeof book.finishedAt !== 'string') continue
    const match = /^(\d{4})-(\d{2})/.exec(book.finishedAt)
    if (!match || Number(match[1]) !== Number(year)) continue
    const month = Number(match[2])
    if (month >= 1 && month <= 12) counts[month - 1] += 1
  }

  return counts.map((count, index) => ({
    month: index + 1,
    label: new Intl.DateTimeFormat('es-ES', { month: 'short' })
      .format(new Date(2000, index, 1))
      .replace('.', ''),
    count,
  }))
}

/**
 * Cuenta días consecutivos con una entrada de diario.
 * La racha sigue activa durante hoy; si aún no hay entrada hoy, ayer mantiene la racha.
 */
export function readingStreak(entries, now = new Date(), sessions = []) {
  const today = localDayNumber(now)
  if (today === null) return 0

  const activityDates = [
    ...entries.filter((entry) => entry.kind === 'diario').map((entry) => entry.createdAt),
    ...sessions.map((session) => session.createdAt),
  ]
  const readingDays = new Set(activityDates.map(localDayNumber).filter((day) => day !== null))

  let day = readingDays.has(today) ? today : readingDays.has(today - 1) ? today - 1 : null
  if (day === null) return 0

  let streak = 0
  while (readingDays.has(day)) {
    streak += 1
    day -= 1
  }
  return streak
}
