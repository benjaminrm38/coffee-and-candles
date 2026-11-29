import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchBooks } from '../src/lib/openLibrary.js'

describe('searchBooks paginación', () => {
  afterEach(() => vi.restoreAllMocks())

  it('envía page y limit, y devuelve numFound', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ numFound: 30, docs: [{ key: '/works/1', title: 'Uno' }] }),
    })
    vi.stubGlobal('fetch', fetchMock)

    const data = await searchBooks('frankenstein', { page: 2, limit: 12 })

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.searchParams.get('page')).toBe('2')
    expect(url.searchParams.get('limit')).toBe('12')
    expect(data.numFound).toBe(30)
    expect(data.page).toBe(2)
    expect(data.docs[0].title).toBe('Uno')
    vi.unstubAllGlobals()
  })

  it('por defecto pide la página 1', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ numFound: 0, docs: [] }) })
    vi.stubGlobal('fetch', fetchMock)
    const data = await searchBooks('frankenstein')
    expect(new URL(fetchMock.mock.calls[0][0]).searchParams.get('page')).toBe('1')
    expect(data.docs).toEqual([])
    vi.unstubAllGlobals()
  })
})
