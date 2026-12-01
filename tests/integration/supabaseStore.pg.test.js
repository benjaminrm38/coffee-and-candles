// Prueba de integración: ver scripts/db-test/README.md. Se omite si no hay PGREST_URL.
import { createClient } from '@supabase/supabase-js'
import { createHmac } from 'node:crypto'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ client: null }))
vi.mock('../../src/lib/supabase.js', () => ({
  isSupabaseConfigured: true,
  supabase: new Proxy(
    {},
    {
      get(_target, prop) {
        const value = state.client[prop]
        return typeof value === 'function' ? value.bind(state.client) : value
      },
    },
  ),
}))

const { supabaseStore: store } = await import('../../src/data/supabaseStore.js')

const URL_BASE = process.env.PGREST_URL
const SECRET = 'super-secret-jwt-token-with-at-least-32-characters-long'
const ANA = 'aaaaaaaa-0000-0000-0000-000000000001'
const BEN = 'bbbbbbbb-0000-0000-0000-000000000002'

const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url')
function jwt(sub, role = 'authenticated') {
  const head = b64({ alg: 'HS256', typ: 'JWT' })
  const body = b64({ sub, role, exp: Math.floor(Date.now() / 1000) + 3600 })
  const sig = createHmac('sha256', SECRET).update(`${head}.${body}`).digest('base64url')
  return `${head}.${body}.${sig}`
}
// PostgREST publica en la raíz; supabase-js añade /rest/v1, así que lo quitamos.
const asUser = (sub, role) =>
  createClient(URL_BASE, jwt(sub, role), {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { fetch: (url, opts) => fetch(String(url).replace('/rest/v1', ''), opts) },
  })
const use = (client) => {
  state.client = client
}

describe.skipIf(!URL_BASE)('supabaseStore contra Postgres + RLS', () => {
  let ana
  let book
  let publicEntry
  let privateEntry

  beforeAll(async () => {
    use(asUser(ANA))
    for (const b of await store.books.list(ANA)) await store.books.remove(b.id)
  })
  afterAll(async () => {
    use(asUser(ANA))
    for (const b of await store.books.list(ANA)) await store.books.remove(b.id)
  })

  it('el trigger crea el perfil y se puede editar', async () => {
    use(asUser(ANA))
    ana = await store.profiles.get(ANA)
    expect(ana.username).toMatch(/^ana_/)
    const updated = await store.profiles.update(ANA, { username: 'ana_lee', displayName: 'Ana Lee', bio: 'Leo de noche', readingGoal: 24 })
    expect(updated).toMatchObject({ username: 'ana_lee', displayName: 'Ana Lee', readingGoal: 24 })
  })

  it('rechaza usernames inválidos y repetidos', async () => {
    use(asUser(BEN))
    const ben = await store.profiles.get(BEN)
    expect(ben).toBeTruthy()
    await expect(store.profiles.update(BEN, { username: 'ana_lee' })).rejects.toThrow(/ya está en uso/)
    await expect(store.profiles.update(BEN, { username: 'A!' })).rejects.toThrow()
  })

  it('crea libros sin duplicarlos y guarda progreso, estado y valoración', async () => {
    use(asUser(ANA))
    const data = { olKey: '/works/OL1W', title: 'Frankenstein', authors: ['Mary Shelley'], year: 1818, pages: 280 }
    book = await store.books.add(ANA, data)
    const again = await store.books.add(ANA, data)
    expect(again.id).toBe(book.id)
    const updated = await store.books.update(book.id, { status: 'leyendo', startedAt: '2026-11-01', currentPage: 70, rating: 4 })
    expect(updated).toMatchObject({ status: 'leyendo', startedAt: '2026-11-01', currentPage: 70, rating: 4, pages: 280 })
    expect(await store.books.list(ANA)).toHaveLength(1)
  })

  it('registra sesiones de lectura de forma atómica y suma páginas al libro', async () => {
    use(asUser(ANA))
    const session = await store.readingSessions.add(ANA, book.id, { durationSeconds: 1200, pagesRead: 12 })
    expect(session).toMatchObject({ userId: ANA, bookId: book.id, durationSeconds: 1200, pagesRead: 12 })
    expect((await store.books.get(book.id)).currentPage).toBe(82)
    await expect(store.readingSessions.add(ANA, book.id, { durationSeconds: 60, pagesRead: 300 })).rejects.toThrow(/superan las páginas restantes/)
    expect((await store.books.get(book.id)).currentPage).toBe(82)
    expect(await store.readingSessions.listByBook(ANA, book.id)).toHaveLength(1)
    expect(await store.readingSessions.listAll(ANA)).toHaveLength(1)
  })

  it('crea, edita, publica y lista entradas', async () => {
    use(asUser(ANA))
    privateEntry = await store.entries.add(ANA, { bookId: book.id, kind: 'nota', body: 'Mi secreto', page: 12 })
    publicEntry = await store.entries.add(ANA, { bookId: book.id, kind: 'resena', body: 'Reseña pública', visibility: 'publica' })
    expect(privateEntry.visibility).toBe('privada')
    const edited = await store.entries.update(privateEntry.id, { body: 'Mi secreto editado', page: 13 })
    expect(edited).toMatchObject({ body: 'Mi secreto editado', page: 13 })
    await expect(store.entries.update(privateEntry.id, { body: '  ' })).rejects.toThrow(/vacío/)
    expect(await store.entries.listByBook(book.id)).toHaveLength(2)
    expect(await store.entries.listAll(ANA)).toHaveLength(2)
  })

  it('otro usuario solo ve lo público y no puede modificar nada ajeno', async () => {
    use(asUser(BEN))
    expect(await store.readingSessions.listAll(BEN)).toEqual([])
    await expect(store.readingSessions.add(BEN, book.id, { durationSeconds: 60, pagesRead: 1 })).rejects.toThrow()
    const seen = await store.entries.listByBook(book.id)
    expect(seen.map((e) => e.body)).toEqual(['Reseña pública'])
    // El libro de Ana es visible (tiene una entrada pública), pero no editable ni borrable.
    expect((await store.books.get(book.id)).userId).toBe(ANA)
    await expect(store.books.update(book.id, { status: 'leido' })).rejects.toThrow()
    await expect(store.entries.add(BEN, { bookId: book.id, body: 'intruso' })).rejects.toThrow()
    await store.entries.remove(publicEntry.id) // RLS: no borra nada, sin error
    await store.books.remove(book.id)
    use(asUser(ANA))
    expect(await store.entries.listByBook(book.id)).toHaveLength(2)
    expect((await store.books.get(book.id)).status).toBe('leyendo')
  })

  it('el visitante anónimo solo ve el perfil público', async () => {
    use(asUser(undefined, 'anon'))
    const feed = await store.publicFeed.listByUsername('ana_lee')
    expect(feed).toHaveLength(1)
    expect(feed[0]).toMatchObject({ body: 'Reseña pública', bookTitle: 'Frankenstein', bookAuthors: ['Mary Shelley'] })
    expect(JSON.stringify(feed)).not.toContain('secreto')
    expect(await store.profiles.getByUsername('ana_lee')).toMatchObject({ displayName: 'Ana Lee' })
    expect(await store.publicFeed.listByUsername('no_existe')).toEqual([])
  })

  it('al despublicar, la entrada desaparece del perfil público', async () => {
    use(asUser(ANA))
    await store.entries.update(publicEntry.id, { visibility: 'privada' })
    use(asUser(undefined, 'anon'))
    expect(await store.publicFeed.listByUsername('ana_lee')).toHaveLength(0)
  })

  it('borrar la cuenta elimina perfil y datos, y un anónimo no puede usar la función', async () => {
    use(asUser(undefined, 'anon'))
    await expect(store.account.remove()).rejects.toThrow()
    const { error: anonDeleteError } = await state.client.rpc('delete_my_account')
    expect(anonDeleteError).toBeTruthy()
    use(asUser(BEN))
    await store.books.add(BEN, { title: 'Libro de Ben' })
    const { error: deleteError } = await state.client.rpc('delete_my_account')
    expect(deleteError).toBeNull()
    use(asUser(undefined, 'anon'))
    expect(await store.profiles.getByUsername((await store.profiles.getByUsername('ana_lee')).username)).toBeTruthy()
    use(asUser(ANA))
    expect(await store.profiles.get(BEN)).toBeNull()
  })
})
