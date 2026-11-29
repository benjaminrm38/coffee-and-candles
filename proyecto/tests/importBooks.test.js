import { describe, expect, it } from 'vitest'
import { bookKey, parseDiaryJson, planImport } from '../src/lib/importBooks.js'

const exportado = (extra = {}) => JSON.stringify({
  profile: { username: 'ana' },
  books: [
    { id: 'b1', title: 'Rayuela', authors: ['Julio Cortázar'], status: 'leido', rating: 5,
      startedAt: '2026-01-02', finishedAt: '2026-02-10', createdAt: '2026-01-01T10:00:00.000Z' },
    { id: 'b2', title: 'Ficciones', authors: ['Jorge Luis Borges'], status: 'leyendo', createdAt: '2026-03-01T09:00:00.000Z' },
  ],
  entries: [
    { id: 'e1', bookId: 'b1', kind: 'cita', body: 'Cita importante', page: 12, visibility: 'publica',
      createdAt: '2026-01-05T08:00:00.000Z', updatedAt: '2026-01-06T08:00:00.000Z' },
    { id: 'e2', bookId: 'b2', kind: 'nota', body: 'Nota suelta', createdAt: '2026-03-02T08:00:00.000Z' },
  ],
  ...extra,
})

describe('parseDiaryJson', () => {
  it('lee una exportación válida y conserva las fechas originales', () => {
    const r = parseDiaryJson(exportado())
    expect(r.errores).toEqual([])
    expect(r.libros).toHaveLength(2)
    expect(r.libros[0].startedAt).toBe('2026-01-02')
    expect(r.libros[0].finishedAt).toBe('2026-02-10')
    expect(r.libros[0].createdAt).toBe('2026-01-01T10:00:00.000Z')
    expect(r.entradas[0].createdAt).toBe('2026-01-05T08:00:00.000Z')
    expect(r.entradas[0].updatedAt).toBe('2026-01-06T08:00:00.000Z')
    expect(r.entradas[0].visibility).toBe('publica')
  })

  it('rechaza JSON roto y archivos que no son una exportación', () => {
    expect(parseDiaryJson('{roto').errores[0]).toMatch(/JSON/)
    expect(parseDiaryJson('[1,2]').errores[0]).toMatch(/exportación/)
    expect(parseDiaryJson('{"x":1}').libros).toEqual([])
  })

  it('descarta libros sin título y entradas sin texto o huérfanas, sin cancelar el resto', () => {
    const r = parseDiaryJson(exportado({
      books: [{ id: 'b1', title: '  ' }, { id: 'b2', title: 'Válido' }],
      entries: [{ bookId: 'b2', body: '' }, { bookId: 'bX', body: 'huérfana' }, { bookId: 'b2', body: 'ok' }],
    }))
    expect(r.libros.map((b) => b.title)).toEqual(['Válido'])
    expect(r.entradas.map((e) => e.body)).toEqual(['ok'])
    expect(r.errores).toHaveLength(3)
  })

  it('sustituye estados y tipos desconocidos por valores por defecto', () => {
    const r = parseDiaryJson(exportado({ books: [{ id: 'b1', title: 'X', status: 'raro', rating: 9 }], entries: [] }))
    expect(r.libros[0].status).toBe('pendiente')
    expect(r.libros[0].rating).toBe(5)
  })
})

describe('bookKey', () => {
  it('ignora mayúsculas, tildes y espacios extra', () => {
    expect(bookKey({ title: '  El  Túnel ', authors: ['Ernesto Sábato'] }))
      .toBe(bookKey({ title: 'el tunel', authors: ['ernesto sabato'] }))
  })
})

describe('planImport', () => {
  it('omite libros que ya están en la biblioteca y enlaza sus entradas al libro existente', () => {
    const parsed = parseDiaryJson(exportado())
    const existentes = [{ id: 'local-1', title: 'rayuela', authors: ['julio cortazar'] }]
    const plan = planImport(parsed, existentes)
    expect(plan.omitidos).toBe(1)
    expect(plan.nuevosLibros.map((b) => b.title)).toEqual(['Ficciones'])
    const entradaRayuela = plan.nuevasEntradas.find((e) => e.body === 'Cita importante')
    expect(entradaRayuela.bookId).toBe('local-1')
  })

  it('no duplica un mismo libro repetido dentro del propio archivo', () => {
    const parsed = parseDiaryJson(exportado({
      books: [{ id: 'b1', title: 'Rayuela', authors: ['Julio Cortázar'] }, { id: 'b9', title: 'RAYUELA', authors: ['julio cortazar'] }],
      entries: [{ bookId: 'b9', body: 'desde el duplicado' }],
    }))
    const plan = planImport(parsed, [])
    expect(plan.nuevosLibros).toHaveLength(1)
    expect(plan.nuevasEntradas[0].bookId).toBe(plan.nuevosLibros[0].id)
  })

  it('genera ids nuevos para lo que sí importa', () => {
    const plan = planImport(parseDiaryJson(exportado()), [])
    expect(plan.nuevosLibros.map((b) => b.id)).not.toContain('b1')
    expect(plan.nuevasEntradas.every((e) => e.id && e.bookId)).toBe(true)
  })
})
