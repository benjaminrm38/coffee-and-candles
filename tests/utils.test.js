import { describe, expect, it } from 'vitest'
import { buildMarkdown } from '../src/lib/exportMarkdown.js'
import { normalizeDoc } from '../src/lib/openLibrary.js'
import { normalizePage, normalizeRating, slugifyUsername } from '../src/lib/utils.js'

describe('slugifyUsername', () => {
  it('quita tildes y símbolos', () => {
    expect(slugifyUsername('María José!')).toBe('maria_jose')
  })
  it('garantiza un mínimo de 3 caracteres', () => {
    expect(slugifyUsername('a').length).toBeGreaterThanOrEqual(3)
    expect(slugifyUsername('').length).toBeGreaterThanOrEqual(3)
  })
  it('limita a 24 caracteres', () => {
    expect(slugifyUsername('x'.repeat(60)).length).toBe(24)
  })
})

describe('normalizeRating y normalizePage', () => {
  it('acepta valores válidos y rechaza el resto', () => {
    expect(normalizeRating(4)).toBe(4)
    expect(normalizeRating('9')).toBe(5)
    expect(normalizeRating(0)).toBeNull()
    expect(normalizeRating('')).toBeNull()
    expect(normalizePage('42')).toBe(42)
    expect(normalizePage('-3')).toBeNull()
    expect(normalizePage('abc')).toBeNull()
  })
})

describe('normalizeDoc (Open Library)', () => {
  it('convierte un resultado completo', () => {
    const book = normalizeDoc({
      key: '/works/OL1W',
      title: 'Frankenstein',
      author_name: ['Mary Shelley'],
      first_publish_year: 1818,
      cover_i: 123,
      number_of_pages_median: 280,
    })
    expect(book).toEqual({
      olKey: '/works/OL1W',
      title: 'Frankenstein',
      authors: ['Mary Shelley'],
      year: 1818,
      pages: 280,
      coverUrl: 'https://covers.openlibrary.org/b/id/123-M.jpg',
    })
  })
  it('tolera campos ausentes', () => {
    const book = normalizeDoc({})
    expect(book.title).toBe('Sin título')
    expect(book.authors).toEqual([])
    expect(book.coverUrl).toBeNull()
  })
})

describe('buildMarkdown', () => {
  it('incluye libro, citas en bloque y visibilidad', () => {
    const md = buildMarkdown({
      profile: { displayName: 'Ana' },
      books: [{ id: 'b1', title: 'Libro A', authors: ['Autor'], status: 'leido', rating: 5 }],
      entries: [
        {
          id: 'e1',
          bookId: 'b1',
          kind: 'cita',
          body: 'Una frase',
          page: 7,
          visibility: 'publica',
          createdAt: '2026-01-02T10:00:00Z',
        },
      ],
    })
    expect(md).toContain('# Diario de lectura de Ana')
    expect(md).toContain('## Libro A')
    expect(md).toContain('5/5')
    expect(md).toContain('> Una frase')
    expect(md).toContain('(p. 7)')
    expect(md).toContain('pública')
  })
})
