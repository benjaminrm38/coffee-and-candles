import { describe, expect, it } from 'vitest'
import { GENRE_GROUPS } from '../src/lib/discoverGenres.js'

describe('GENRE_GROUPS', () => {
  const genres = GENRE_GROUPS.flatMap((group) => group.genres)

  it('incluye una variedad amplia de familias y subgéneros', () => {
    expect(GENRE_GROUPS.length).toBeGreaterThanOrEqual(6)
    expect(genres.length).toBeGreaterThanOrEqual(40)
  })

  it('incluye los géneros solicitados con términos de búsqueda', () => {
    const labels = new Map(genres.map((genre) => [genre.label.toLocaleLowerCase('es'), genre.subject]))
    expect(labels.get('dark romance')).toBeTruthy()
    expect(labels.get('thriller')).toBeTruthy()
    expect(labels.get('misterio detectivesco')).toBeTruthy()
    expect(labels.get('fantasía clásica')).toBeTruthy()
    expect(labels.get('ciencia ficción')).toBeTruthy()
  })

  it('mantiene etiquetas únicas y sujetos de búsqueda no vacíos', () => {
    expect(new Set(genres.map((genre) => genre.label)).size).toBe(genres.length)
    expect(genres.every((genre) => genre.subject.trim().length > 1)).toBe(true)
  })
})
