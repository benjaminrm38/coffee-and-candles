import { kindLabel, statusLabel } from './constants.js'
import { formatDate } from './utils.js'

/** Genera un Markdown con todo el diario: un apartado por libro y sus entradas. */
export function buildMarkdown({ profile, books, entries }) {
  const lines = [`# Diario de lectura de ${profile?.displayName || profile?.username || 'lector'}`, '']
  const sorted = [...books].sort((a, b) => a.title.localeCompare(b.title, 'es'))

  for (const book of sorted) {
    lines.push(`## ${book.title}`)
    const meta = [book.authors?.join(', '), statusLabel(book.status)]
    if (book.rating) meta.push(`${book.rating}/5`)
    lines.push(`*${meta.filter(Boolean).join(' · ')}*`, '')

    const own = entries
      .filter((e) => e.bookId === book.id)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))

    for (const e of own) {
      const page = e.page ? ` (p. ${e.page})` : ''
      const visibility = e.visibility === 'publica' ? 'pública' : 'privada'
      lines.push(`### ${kindLabel(e.kind)}${page} — ${formatDate(e.createdAt)} — ${visibility}`)
      lines.push(
        e.kind === 'cita'
          ? e.body
              .split('\n')
              .map((l) => `> ${l}`)
              .join('\n')
          : e.body,
        '',
      )
    }
  }
  return lines.join('\n')
}

export function downloadFile(filename, content, mime = 'text/plain') {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
