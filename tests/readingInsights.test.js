import { describe, expect, it } from 'vitest'
import { booksReadByMonth, readingStreak } from '../src/lib/readingInsights.js'

describe('booksReadByMonth', () => {
  it('cuenta libros terminados por mes y conserva los meses vacíos', () => {
    const books = [
      { status: 'leido', finishedAt: '2026-01-03' },
      { status: 'leido', finishedAt: '2026-01-29' },
      { status: 'leido', finishedAt: '2026-11-02T10:00:00Z' },
      { status: 'leyendo', finishedAt: '2026-01-04' },
      { status: 'leido', finishedAt: '2025-12-31' },
      { status: 'leido', finishedAt: null },
    ]
    const months = booksReadByMonth(books, 2026)
    expect(months).toHaveLength(12)
    expect(months[0]).toMatchObject({ month: 1, count: 2 })
    expect(months[1].count).toBe(0)
    expect(months[10]).toMatchObject({ month: 11, count: 1 })
  })
})

describe('readingStreak', () => {
  const now = new Date(2026, 10, 30, 12)
  const entry = (kind, createdAt) => ({ kind, createdAt })

  it('cuenta días consecutivos hasta hoy', () => {
    expect(readingStreak([
      entry('diario', '2026-11-30T09:00:00'),
      entry('diario', '2026-11-29T20:00:00'),
      entry('diario', '2026-11-28T08:00:00'),
      entry('nota', '2026-11-27T08:00:00'),
    ], now)).toBe(3)
  })

  it('mantiene la racha de ayer si aún no hay entrada hoy', () => {
    expect(readingStreak([
      entry('diario', '2026-11-29T08:00:00'),
      entry('diario', '2026-11-28T08:00:00'),
    ], now)).toBe(2)
  })

  it('no cuenta las notas como días de lectura ni conserva una racha antigua', () => {
    expect(readingStreak([
      entry('nota', '2026-11-30T08:00:00'),
      entry('diario', '2026-11-27T08:00:00'),
    ], now)).toBe(0)
  })

  it('cuenta sesiones guardadas como días de lectura', () => {
    expect(readingStreak([], now, [
      { createdAt: '2026-11-30T10:00:00' },
      { createdAt: '2026-11-29T09:00:00' },
    ])).toBe(2)
  })

  it('tolera fechas inválidas y entradas vacías', () => {
    expect(readingStreak([entry('diario', 'fecha inválida')], now)).toBe(0)
    expect(readingStreak([], now)).toBe(0)
  })
})
