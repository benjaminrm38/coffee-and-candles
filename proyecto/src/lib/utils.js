/** Convierte cualquier texto en un nombre de usuario válido: minúsculas, sin tildes, a-z, 0-9 y guion bajo. */
export function slugifyUsername(text) {
  const base = String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 24)
  return base.length >= 3 ? base : `lector_${base || 'nuevo'}`.slice(0, 24)
}

/** Limita una valoración a 0-5 o devuelve null si no es válida. */
export function normalizeRating(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Math.round(Number(value))
  if (Number.isNaN(n)) return null
  return Math.min(5, Math.max(0, n)) || null
}

export function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  // Las fechas sin hora (AAAA-MM-DD) se leen en UTC para que no se desplacen un día según la zona.
  const timeZone = iso.length === 10 ? 'UTC' : undefined
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone })
}

/** Número de página válido (entero positivo) o null. */
export function normalizePage(value) {
  if (value === '' || value === null || value === undefined) return null
  const n = Math.floor(Number(value))
  return Number.isFinite(n) && n > 0 ? n : null
}

/** Hash simple y estable para elegir colores de portada generada. */
export function hashString(text) {
  let h = 0
  for (let i = 0; i < text.length; i += 1) h = (h * 31 + text.charCodeAt(i)) >>> 0
  return h
}

export function newId() {
  return globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}
