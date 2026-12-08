import { describe, expect, it } from 'vitest'
import { buildSearchParams, normalizeText, rankDocs } from '../src/lib/openLibrary.js'

describe('normalizeText', () => {
  it('ignora tildes, mayúsculas y signos', () => {
    expect(normalizeText('La Emperatriz!')).toBe('la emperatriz')
    expect(normalizeText('Cien años de soledad')).toBe('cien anos de soledad')
  })
})

describe('rankDocs', () => {
  it('pone primero el título exacto aunque tenga menos ediciones', () => {
    const docs = [
      { title: 'La emperatriz de los sueños', edition_count: 90 },
      { title: 'La emperatriz', edition_count: 3 },
    ]
    expect(rankDocs('La emperatriz', docs)[0].title).toBe('La emperatriz')
  })

  it('ordena el resto de más a menos ediciones', () => {
    const docs = [
      { title: 'Libro A', edition_count: 2 },
      { title: 'Libro B', edition_count: 50 },
      { title: 'Libro C', edition_count: 10 },
    ]
    expect(rankDocs('algo', docs).map((d) => d.title)).toEqual(['Libro B', 'Libro C', 'Libro A'])
  })

  it('no modifica el array original', () => {
    const docs = [{ title: 'X', edition_count: 1 }, { title: 'Y', edition_count: 9 }]
    rankDocs('x', docs)
    expect(docs[0].title).toBe('X')
  })
})

describe('buildSearchParams', () => {
  it('filtra por español dentro de la consulta y da peso a lang=es', () => {
    const p = buildSearchParams('La emperatriz')
    expect(p.get('q')).toBe('La emperatriz language:spa')
    expect(p.get('lang')).toBe('es')
  })
  it('sin idioma no añade filtro', () => {
    const p = buildSearchParams('Frankenstein', { language: null })
    expect(p.get('q')).toBe('Frankenstein')
    expect(p.has('lang')).toBe(false)
  })
})
