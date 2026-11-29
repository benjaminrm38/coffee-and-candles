import { describe, expect, it } from 'vitest'
import { booksReadInYear, normalizeGoal, progressPercent, statusPatch } from '../src/lib/readingStatus.js'
import { formatDate } from '../src/lib/utils.js'

describe('statusPatch', () => {
  it('al empezar a leer fija la fecha de inicio y borra la de fin', () => {
    expect(statusPatch({ startedAt: null, finishedAt: '2026-01-01' }, 'leyendo', '2026-03-05')).toEqual({
      status: 'leyendo',
      startedAt: '2026-03-05',
      finishedAt: null,
    })
  })
  it('no pisa una fecha de inicio que ya existía', () => {
    expect(statusPatch({ startedAt: '2026-02-01' }, 'leyendo', '2026-03-05').startedAt).toBe('2026-02-01')
  })
  it('al terminar fija fin, rellena inicio y completa las páginas', () => {
    const patch = statusPatch({ startedAt: null, pages: 300 }, 'leido', '2026-04-10')
    expect(patch).toMatchObject({
      status: 'leido',
      startedAt: '2026-04-10',
      finishedAt: '2026-04-10',
      currentPage: 300,
    })
  })
  it('«quiero leer» no toca fechas', () => {
    expect(statusPatch({ startedAt: '2026-02-01' }, 'quiero_leer')).toEqual({ status: 'quiero_leer' })
  })
})

describe('progreso y metas', () => {
  it('calcula el porcentaje y lo limita a 100', () => {
    expect(progressPercent(50, 200)).toBe(25)
    expect(progressPercent(300, 200)).toBe(100)
    expect(progressPercent(null, 200)).toBeNull()
    expect(progressPercent(10, null)).toBeNull()
  })
  it('cuenta solo los libros terminados en el año', () => {
    const books = [
      { status: 'leido', finishedAt: '2026-05-01' },
      { status: 'leido', finishedAt: '2025-12-31' },
      { status: 'leyendo', finishedAt: null },
      { status: 'leido', finishedAt: null },
    ]
    expect(booksReadInYear(books, 2026)).toBe(1)
  })
  it('valida la meta anual', () => {
    expect(normalizeGoal('12')).toBe(12)
    expect(normalizeGoal('0')).toBeNull()
    expect(normalizeGoal('5000')).toBeNull()
    expect(normalizeGoal('')).toBeNull()
  })
  it('las fechas sin hora no se desplazan de día', () => {
    expect(formatDate('2026-03-01')).toMatch(/1/)
    expect(formatDate('2026-03-01')).toMatch(/2026/)
  })
})
